// The real crew routes on an in-memory Postgres. Only the cookie and the connection are stand-ins.
import { PGlite } from "@electric-sql/pglite";
import { generateDrizzleJson, generateMigration } from "drizzle-kit/api";
import { count, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { beforeAll, expect, test, vi } from "vitest";
import * as schema from "@/db/schema";

const jars: Record<string, Map<string, string>> = {};
let who = "asha";
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => {
    const jar = (jars[who] ??= new Map());
    return {
      get: (name: string) => (jar.has(name) ? { value: jar.get(name) } : undefined),
      set: (name: string, value: string) => jar.set(name, value),
    };
  },
}));

const db = drizzle(new PGlite(), { schema });
// The Neon driver sends a batch in one go. Here the queries simply run one after another.
const batch = async (queries: PromiseLike<unknown>[]) => { for (const query of queries) await query; };
vi.mock("@/db", () => ({ getDb: () => Object.assign(db, { batch }) }));

const crewsRoute = await import("@/app/api/crews/route");
const crewRoute = await import("@/app/api/crews/[id]/route");
const cheersRoute = await import("@/app/api/crews/[id]/cheers/route");
const joinRoute = await import("@/app/api/join/[code]/route");
const sessionsRoute = await import("@/app/api/sessions/route");

const body = (value: unknown) => new Request("http://test", { method: "POST", body: JSON.stringify(value) });
const crewAt = (id: string) => ({ params: Promise.resolve({ id }) });
const read = async (id: string) => crewRoute.GET(new Request("http://test"), crewAt(id));

beforeAll(async () => {
  for (const line of await generateMigration(generateDrizzleJson({}), generateDrizzleJson(schema))) await db.execute(line);
});

test("only members can read or write a crew, and a session counts once", async () => {
  const { id } = await (await crewsRoute.POST(body({ name: "Walkers", nickname: "Asha" }))).json();
  const session = { id: crypto.randomUUID(), finishedAt: Date.now(), seconds: 60, done: [{ exerciseId: "squat", count: 10 }] };
  await sessionsRoute.POST(body(session));
  await sessionsRoute.POST(body(session)); // a retry
  const crew = await (await read(id)).json();
  expect(crew.moves).toBe(30); // 10 reps and 20 for showing up
  expect(crew.feed).toHaveLength(1);
  const cheer = () => cheersRoute.POST(body({ postId: crew.feed[0].id, on: true }), crewAt(id));
  const cheers = async () => (await db.select({ total: count() }).from(schema.cheers))[0].total;

  // Someone without a cookie, then a guest with a crew of their own.
  who = "nobody";
  expect((await read(id)).status).toBe(404);
  expect((await cheer()).status).toBe(404);

  who = "stranger";
  const own = await (await crewsRoute.POST(body({ name: "Other", nickname: "Sam" }))).json();
  expect((await read(id)).status).toBe(404);
  expect((await cheer()).status).toBe(404);
  // Their own crew must not be a way into an entry of this one.
  expect((await cheersRoute.POST(body({ postId: crew.feed[0].id, on: true }), crewAt(own.id))).status).toBe(404);
  await sessionsRoute.POST(body({ ...session, id: crypto.randomUUID() }));
  expect(await cheers()).toBe(0);
  const [ledger] = await db.select({ rows: count() }).from(schema.movesLedger).where(eq(schema.movesLedger.crewId, id));
  expect(ledger.rows).toBe(1);

  // After joining with a name, both work.
  await joinRoute.POST(body({ nickname: "Sam" }), { params: Promise.resolve({ code: crew.code }) });
  expect((await (await read(id)).json()).members).toHaveLength(2);
  expect((await cheer()).status).toBe(200);
  expect(await cheers()).toBe(1);
});
