// One coach answer. Order matters: safety check, then daily limits, then Gemini, then our own tip.
import { eq, sql, sum } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { aiUsage } from "@/db/schema";
import { builtInAnswer, safetyAnswer, type CoachAnswer } from "@/lib/coach";
import { askGemini } from "@/lib/gemini";
import { getOrCreateGuest } from "@/lib/guest";
import { AI_MESSAGES_ALL, AI_MESSAGES_EACH, CHAT_SENT, MESSAGE_LENGTH } from "@/lib/rules";

const ChatInput = z.strictObject({
  messages: z
    .array(z.strictObject({ from: z.enum(["you", "coach"]), text: z.string().trim().min(1).max(4000) }))
    .min(1)
    .max(CHAT_SENT)
    .refine((all) => all[all.length - 1].from === "you")
    .refine((all) => all.every((m) => m.from === "coach" || m.text.length <= MESSAGE_LENGTH)),
});

/** Counts this message. False when this guest, or everyone together, has used up today's share. */
async function withinLimits() {
  const db = getDb();
  const guest = await getOrCreateGuest();
  const day = new Date().toISOString().slice(0, 10);
  const [all] = await db.select({ total: sum(aiUsage.count).mapWith(Number) }).from(aiUsage).where(eq(aiUsage.day, day));
  if ((all.total ?? 0) >= AI_MESSAGES_ALL) return false;
  const [mine] = await db
    .insert(aiUsage)
    .values({ guestId: guest.id, day, count: 1 })
    .onConflictDoUpdate({ target: [aiUsage.guestId, aiUsage.day], set: { count: sql`${aiUsage.count} + 1` } })
    .returning({ count: aiUsage.count });
  return mine.count <= AI_MESSAGES_EACH;
}

export async function POST(request: Request) {
  const input = ChatInput.safeParse(await request.json().catch(() => null));
  if (!input.success) return Response.json({ error: "This message could not be read" }, { status: 400 });
  const { messages } = input.data;

  const fixed = safetyAnswer(messages[messages.length - 1].text);
  if (fixed) return Response.json(fixed);

  let answer: CoachAnswer = builtInAnswer(messages);
  try {
    if (process.env.GEMINI_API_KEY && (await withinLimits())) {
      const text = await askGemini(messages);
      if (text) answer = { source: "ai", text };
    }
  } catch (error) {
    // Without the database we cannot limit the cost, so we answer with a tip.
    console.error("Coach: could not check the limits", error);
  }
  return Response.json(answer);
}
