// GET lists my crews and the Demo crew. POST makes a crew with me in it.
import { and, count, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { FIRST_ROAD } from "@/data/road";
import { getDb } from "@/db";
import { crewMembers, crews, guests, roads } from "@/db/schema";
import { CrewName, makeCode, Nickname } from "@/lib/crews";
import { getGuest, getOrCreateGuest } from "@/lib/guest";
import { MAX_CREWS_EACH } from "@/lib/rules";

const CrewInput = z.strictObject({ name: CrewName, nickname: Nickname });

export async function GET() {
  try {
    const db = getDb();
    const guest = await getGuest();
    const mine = guest
      ? await db
          .select({ id: crews.id, name: crews.name })
          .from(crewMembers)
          .innerJoin(crews, eq(crews.id, crewMembers.crewId))
          .where(and(eq(crewMembers.guestId, guest.id), eq(crews.isDemo, false)))
          .orderBy(desc(crewMembers.joinedAt))
      : [];
    const [demo] = await db.select({ id: crews.id, name: crews.name }).from(crews).where(eq(crews.isDemo, true)).limit(1);
    return Response.json({ crews: mine, demo: demo ?? null });
  } catch (error) {
    console.error("Could not load crews", error);
    return Response.json({ error: "Could not load your crews" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  const input = CrewInput.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: "Please add a crew name and your name" }, { status: 400 });

  try {
    const db = getDb();
    const guest = await getOrCreateGuest();
    const [mine] = await db.select({ total: count() }).from(crewMembers).where(eq(crewMembers.guestId, guest.id));
    if (mine.total >= MAX_CREWS_EACH) return Response.json({ error: `You can be in ${MAX_CREWS_EACH} crews` }, { status: 409 });

    const id = crypto.randomUUID();
    await db.batch([
      db.insert(roads).values(FIRST_ROAD).onConflictDoNothing(),
      db.update(guests).set({ nickname: input.data.nickname }).where(eq(guests.id, guest.id)),
      db.insert(crews).values({ id, name: input.data.name, code: makeCode(), roadId: FIRST_ROAD.id, createdBy: guest.id }),
      db.insert(crewMembers).values({ crewId: id, guestId: guest.id }),
    ]);
    return Response.json({ id });
  } catch (error) {
    console.error("Could not make the crew", error);
    return Response.json({ error: "Could not make the crew. Please try again" }, { status: 503 });
  }
}
