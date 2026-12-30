// Adds the Demo crew: three invented people, clearly labelled. Run: npm run db:seed
// Every row has a fixed id and existing rows are left alone, so running it twice is safe.
import { existsSync } from "node:fs";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { FIRST_ROAD } from "../src/data/road.ts";
import { cheers, crewMembers, crews, guests, movesLedger, posts, roads, sessions } from "../src/db/schema.ts";

if (existsSync(".env.local")) process.loadEnvFile(".env.local");
if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing. Run: npx vercel env pull .env.local");
  process.exit(1);
}
const db = drizzle(neon(process.env.DATABASE_URL));

const uid = (kind, n) => `de300000-0000-4000-8${kind}00-${String(n).padStart(12, "0")}`;
const CREW = uid(0, 1);
const HOUR = 60 * 60 * 1000;

const people = [
  { id: uid(1, 1), nickname: "Tara (Demo)", avatarColour: "crew", level: "new" },
  { id: uid(1, 2), nickname: "Kabir (Demo)", avatarColour: "meals", level: "back" },
  { id: uid(1, 3), nickname: "Meenu (Demo)", avatarColour: "mood", level: "some" },
];

// Who, how many hours ago, and what they did. 1 move per rep, 1 per 5 seconds, 20 for showing up.
const reps = (exerciseId, count) => ({ exerciseId, count, unit: "reps" });
const secs = (exerciseId, count) => ({ exerciseId, count, unit: "seconds" });
const done = [
  [0, 1, [reps("squat", 24), secs("march", 60)]],
  [1, 3, [reps("wall-push-up", 20), secs("arm-raise", 60)]],
  [2, 26, [reps("squat", 30), reps("wall-push-up", 24)]],
  [0, 28, [secs("march", 120), secs("arm-raise", 60)]],
  [1, 50, [reps("squat", 36), secs("march", 90)]],
  [2, 53, [reps("wall-push-up", 30), reps("squat", 30)]],
  [0, 75, [reps("squat", 24), secs("arm-raise", 90)]],
  [2, 98, [reps("squat", 40), secs("march", 120)]],
  [1, 100, [reps("wall-push-up", 24), secs("march", 60)]],
];
const rows = done.map(([person, hoursAgo, exercises], i) => ({
  id: uid(2, i + 1),
  guestId: people[person].id,
  kind: "workout",
  exercises,
  moves: 20 + exercises.reduce((sum, e) => sum + (e.unit === "reps" ? e.count : Math.floor(e.count / 5)), 0),
  seconds: 420,
  createdAt: new Date(Date.now() - hoursAgo * HOUR),
}));

const add = (table, values) => db.insert(table).values(values).onConflictDoNothing();
await db.batch([
  add(roads, FIRST_ROAD),
  // Not a real token hash, so nobody can sign in as a demo person.
  add(guests, people.map((p, i) => ({ ...p, tokenHash: `demo-${i + 1}`, isDemo: true }))),
  add(crews, { id: CREW, code: "DEMO", name: "Demo crew", roadId: FIRST_ROAD.id, isDemo: true }),
  add(crewMembers, people.map((p) => ({ crewId: CREW, guestId: p.id }))),
  add(sessions, rows),
  add(movesLedger, rows.map((r, i) => ({ id: uid(3, i + 1), crewId: CREW, guestId: r.guestId, sessionId: r.id, moves: r.moves, createdAt: r.createdAt }))),
  add(posts, rows.map((r, i) => ({ id: uid(4, i + 1), crewId: CREW, guestId: r.guestId, kind: "effort", sessionId: r.id, createdAt: r.createdAt }))),
  add(cheers, rows.flatMap((r, i) => people.filter((p) => p.id !== r.guestId).slice(0, (i % 2) + 1).map((p) => ({ postId: uid(4, i + 1), guestId: p.id })))),
]);
console.log("The Demo crew is ready.");
