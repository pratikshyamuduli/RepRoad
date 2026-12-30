// GET shows what a link leads to: the crew's name and size, nothing else. POST joins with just a name.
import { and, count, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { crewMembers, crews, guests } from "@/db/schema";
import { isMember, Nickname } from "@/lib/crews";
import { getOrCreateGuest } from "@/lib/guest";
import { MAX_CREW_MEMBERS, MAX_CREWS_EACH } from "@/lib/rules";

const JoinInput = z.strictObject({ nickname: Nickname });

async function findCrew(code: string) {
  const db = getDb();
  const [crew] = await db
    .select({ id: crews.id, name: crews.name })
    .from(crews)
    .where(and(eq(crews.code, code.toUpperCase()), eq(crews.isDemo, false)))
    .limit(1);
  if (!crew) return null;
  const [size] = await db.select({ total: count() }).from(crewMembers).where(eq(crewMembers.crewId, crew.id));
  return { ...crew, members: size.total };
}

const noCrew = () => Response.json({ error: "This link doesn't match a crew" }, { status: 404 });

export async function GET(_request: Request, { params }: RouteContext<"/api/join/[code]">) {
  try {
    const crew = await findCrew((await params).code);
    return crew ? Response.json({ name: crew.name, members: crew.members }) : noCrew();
  } catch (error) {
    console.error("Could not read the invite", error);
    return Response.json({ error: "Could not open this invite right now" }, { status: 503 });
  }
}

export async function POST(request: Request, { params }: RouteContext<"/api/join/[code]">) {
  const input = JoinInput.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: "Please add your name" }, { status: 400 });

  try {
    const db = getDb();
    const crew = await findCrew((await params).code);
    if (!crew) return noCrew();
    const guest = await getOrCreateGuest();

    if (!(await isMember(crew.id, guest.id))) {
      const [mine] = await db.select({ total: count() }).from(crewMembers).where(eq(crewMembers.guestId, guest.id));
      if (crew.members >= MAX_CREW_MEMBERS) return Response.json({ error: `This crew is full. A crew has up to ${MAX_CREW_MEMBERS} people` }, { status: 409 });
      if (mine.total >= MAX_CREWS_EACH) return Response.json({ error: `You can be in ${MAX_CREWS_EACH} crews` }, { status: 409 });
    }
    await db.batch([
      db.update(guests).set({ nickname: input.data.nickname }).where(eq(guests.id, guest.id)),
      db.insert(crewMembers).values({ crewId: crew.id, guestId: guest.id }).onConflictDoNothing(),
    ]);
    return Response.json({ id: crew.id });
  } catch (error) {
    console.error("Could not join the crew", error);
    return Response.json({ error: "Could not join right now. Please try again" }, { status: 503 });
  }
}
