// GET returns the current guest and creates one on the first visit.
// PATCH saves nickname, colour and level. Nothing else from the phone is accepted.
import { count, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { guests, sessions } from "@/db/schema";
import { getGuest, getOrCreateGuest } from "@/lib/guest";

// strictObject refuses unknown fields, so health answers can never be saved by mistake.
const ProfileInput = z.strictObject({
  nickname: z.string().trim().min(1).max(20).nullable(),
  avatarColour: z.enum(["workout", "meals", "crew", "water", "mood"]),
  level: z.enum(["new", "some", "back", "regular"]),
});

export async function GET() {
  try {
    const guest = await getOrCreateGuest();
    const [total] = await getDb()
      .select({ showUps: count() })
      .from(sessions)
      .where(eq(sessions.guestId, guest.id));

    return Response.json({
      nickname: guest.nickname,
      avatarColour: guest.avatarColour,
      level: guest.level,
      showUps: total.showUps,
    });
  } catch (error) {
    console.error("Could not load the guest", error);
    return Response.json({ error: "Could not load your profile" }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  const input = ProfileInput.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: "Please check your details" }, { status: 400 });

  try {
    const guest = await getGuest();
    if (!guest) return Response.json({ error: "No guest yet" }, { status: 401 });
    await getDb().update(guests).set(input.data).where(eq(guests.id, guest.id));
    return Response.json({ ok: true });
  } catch (error) {
    console.error("Could not save the guest", error);
    return Response.json({ error: "Could not save your profile" }, { status: 503 });
  }
}
