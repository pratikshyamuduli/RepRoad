// GET is the whole crew screen, for members only. DELETE means "I leave this crew".
import { and, asc, count, desc, eq, gte, inArray, max, sum } from "drizzle-orm";
import { EXERCISE_BY_ID } from "@/data/exercises";
import { getDb } from "@/db";
import { cheers, crewMembers, guests, movesLedger, posts, sessions } from "@/db/schema";
import { isMember, readableCrew, startOfDay } from "@/lib/crews";
import { getGuest } from "@/lib/guest";

const FEED_LENGTH = 30;
const notFound = () => Response.json({ error: "Crew not found" }, { status: 404 });

export async function GET(_request: Request, { params }: RouteContext<"/api/crews/[id]">) {
  try {
    const { id } = await params;
    const guest = await getGuest();
    const crew = guest && (await readableCrew(id, guest.id));
    if (!crew) return notFound(); // the same answer for "no such crew" and "not yours"

    const db = getDb();
    const [[road], members, active, feed, member] = await Promise.all([
      db.select({ moves: sum(movesLedger.moves).mapWith(Number) }).from(movesLedger).where(eq(movesLedger.crewId, id)),
      db
        .select({ id: guests.id, nickname: guests.nickname, colour: guests.avatarColour })
        .from(crewMembers)
        .innerJoin(guests, eq(guests.id, crewMembers.guestId))
        .where(eq(crewMembers.crewId, id))
        .orderBy(asc(crewMembers.joinedAt)),
      db
        .select({ guestId: movesLedger.guestId, last: max(movesLedger.createdAt) })
        .from(movesLedger)
        .where(and(eq(movesLedger.crewId, id), gte(movesLedger.createdAt, startOfDay())))
        .groupBy(movesLedger.guestId),
      db
        .select({ id: posts.id, guestId: posts.guestId, nickname: guests.nickname, colour: guests.avatarColour, exercises: sessions.exercises, at: sessions.createdAt })
        .from(posts)
        .innerJoin(guests, eq(guests.id, posts.guestId))
        .innerJoin(sessions, eq(sessions.id, posts.sessionId))
        .where(and(eq(posts.crewId, id), eq(posts.kind, "effort")))
        .orderBy(desc(sessions.createdAt))
        .limit(FEED_LENGTH),
      isMember(id, guest.id),
    ]);

    const postIds = feed.map((entry) => entry.id);
    const [totals, mine] = postIds.length
      ? await Promise.all([
          db.select({ postId: cheers.postId, total: count() }).from(cheers).where(inArray(cheers.postId, postIds)).groupBy(cheers.postId),
          db.select({ postId: cheers.postId }).from(cheers).where(and(inArray(cheers.postId, postIds), eq(cheers.guestId, guest.id))),
        ])
      : [[], []];

    const activeToday = new Set(active.map((a) => a.guestId));
    return Response.json({
      id: crew.id,
      name: crew.name,
      isDemo: crew.isDemo,
      isMember: member,
      code: member ? crew.code : null,
      moves: road.moves ?? 0,
      members: members.map((m) => ({ ...m, today: activeToday.has(m.id) })),
      feed: feed.map(({ guestId, exercises, ...entry }) => ({
        ...entry,
        isMe: guestId === guest.id,
        did: exercises.map((e) => EXERCISE_BY_ID.get(e.exerciseId)?.name).filter(Boolean),
        cheers: totals.find((t) => t.postId === entry.id)?.total ?? 0,
        cheered: mine.some((c) => c.postId === entry.id),
      })),
    });
  } catch (error) {
    console.error("Could not load the crew", error);
    return Response.json({ error: "Could not load the crew" }, { status: 503 });
  }
}

export async function DELETE(_request: Request, { params }: RouteContext<"/api/crews/[id]">) {
  try {
    const { id } = await params;
    const guest = await getGuest();
    if (!guest || !(await readableCrew(id, guest.id))) return notFound();
    // Moves already given stay on the road, so leaving never sets the crew back.
    await getDb().delete(crewMembers).where(and(eq(crewMembers.crewId, id), eq(crewMembers.guestId, guest.id)));
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Could not leave the crew", error);
    return Response.json({ error: "Could not leave the crew" }, { status: 503 });
  }
}
