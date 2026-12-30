// Adds or takes back my cheer on a feed entry. Members only.
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { cheers, posts } from "@/db/schema";
import { isMember } from "@/lib/crews";
import { getGuest } from "@/lib/guest";

const CheerInput = z.strictObject({ postId: z.uuid(), on: z.boolean() });

export async function POST(request: Request, { params }: RouteContext<"/api/crews/[id]/cheers">) {
  const { id } = await params;
  const input = CheerInput.safeParse(await request.json().catch(() => null));
  if (!input.success || !z.uuid().safeParse(id).success) return Response.json({ error: "Could not read this" }, { status: 400 });
  const { postId, on } = input.data;

  try {
    const db = getDb();
    const guest = await getGuest();
    if (!guest || !(await isMember(id, guest.id))) return Response.json({ error: "Crew not found" }, { status: 404 });
    // The entry must be in this crew, or a member of one crew could reach into another.
    const [post] = await db.select({ id: posts.id }).from(posts).where(and(eq(posts.id, postId), eq(posts.crewId, id))).limit(1);
    if (!post) return Response.json({ error: "Not found" }, { status: 404 });

    if (on) await db.insert(cheers).values({ postId, guestId: guest.id }).onConflictDoNothing();
    else await db.delete(cheers).where(and(eq(cheers.postId, postId), eq(cheers.guestId, guest.id)));
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Could not save the cheer", error);
    return Response.json({ error: "Could not save the cheer" }, { status: 503 });
  }
}
