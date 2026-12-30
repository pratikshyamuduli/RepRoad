// Returns the current guest and creates one on the first visit.
import { count, eq } from "drizzle-orm";
import { getDb } from "@/db";
import { sessions } from "@/db/schema";
import { getOrCreateGuest } from "@/lib/guest";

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
