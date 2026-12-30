// Saves a finished session. The server works out the moves itself and never trusts a total.
import { and, count, desc, eq, lt } from "drizzle-orm";
import { z } from "zod";
import { EXERCISE_BY_ID } from "@/data/exercises";
import { getDb } from "@/db";
import { crewMembers, movesLedger, posts, sessions } from "@/db/schema";
import { effortPostId } from "@/lib/crews";
import { getOrCreateGuest } from "@/lib/guest";
import { countMoves, isComeback } from "@/lib/rules";

const OLDEST_MS = 30 * 24 * 60 * 60 * 1000; // sessions kept offline for longer count as this old

const SessionInput = z.strictObject({
  id: z.uuid(),
  finishedAt: z.number().int().positive(),
  seconds: z.number().int().min(0).max(3600),
  done: z
    .array(
      z.strictObject({
        exerciseId: z.string().refine((id) => EXERCISE_BY_ID.has(id)),
        count: z.number().int().min(1).max(1000),
      }),
    )
    .min(1)
    .max(20),
});

export async function POST(request: Request) {
  const input = SessionInput.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: "This session could not be read" }, { status: 400 });
  const { id, seconds, done } = input.data;

  try {
    const db = getDb();
    const guest = await getOrCreateGuest();
    const [saved] = await db.select().from(sessions).where(eq(sessions.id, id)).limit(1);
    if (saved && saved.guestId !== guest.id) return Response.json({ error: "Not your session" }, { status: 409 });

    // The phone's clock may be wrong, so the time must be in the recent past.
    const now = Date.now();
    const finishedAt = saved?.createdAt ?? new Date(Math.min(now, Math.max(now - OLDEST_MS, input.data.finishedAt)));
    const [last] = await db
      .select({ at: sessions.createdAt })
      .from(sessions)
      .where(and(eq(sessions.guestId, guest.id), lt(sessions.createdAt, finishedAt)))
      .orderBy(desc(sessions.createdAt))
      .limit(1);
    const comeback = isComeback(last?.at.getTime() ?? null, finishedAt.getTime());

    const exercises = done.map((d) => ({ ...d, unit: EXERCISE_BY_ID.get(d.exerciseId)!.unit }));
    const moves = countMoves(exercises, seconds, comeback);

    if (!saved) {
      const crews = await db.select({ crewId: crewMembers.crewId }).from(crewMembers).where(eq(crewMembers.guestId, guest.id));
      const addSession = db
        .insert(sessions)
        .values({ id, guestId: guest.id, kind: "workout", exercises, moves: moves.total, seconds, createdAt: finishedAt })
        .onConflictDoNothing();
      // A batch is all or nothing: a saved session always has its crew moves and feed entry.
      if (crews.length === 0) await addSession;
      else {
        const credits = crews.map(({ crewId }) => ({ crewId, guestId: guest.id, sessionId: id, moves: moves.total }));
        const entries = crews.map(({ crewId }) => ({ id: effortPostId(id, crewId), crewId, guestId: guest.id, kind: "effort" as const, sessionId: id }));
        await db.batch([
          addSession,
          db.insert(movesLedger).values(credits).onConflictDoNothing(),
          db.insert(posts).values(entries).onConflictDoNothing(),
        ]);
      }
    }

    const [total] = await db.select({ showUps: count() }).from(sessions).where(eq(sessions.guestId, guest.id));
    return Response.json({ moves: moves.total, effort: moves.effort, comeback, showUps: total.showUps });
  } catch (error) {
    console.error("Could not save the session", error);
    return Response.json({ error: "Could not save the session" }, { status: 503 });
  }
}
