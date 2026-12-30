// Crew rules on the server. Every crew route asks canRead or isMember before it touches anything.
import "server-only";
import { createHash, randomInt } from "node:crypto";
import { and, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/db";
import { crewMembers, crews } from "@/db/schema";

export const Nickname = z.string().trim().min(1).max(20);
export const CrewName = z.string().trim().min(1).max(30);

const LETTERS = "ABCDEFGHJKLMNPQRSTUVWXYZ"; // no I or O, they look like 1 and 0

export function makeCode() {
  return Array.from({ length: 6 }, () => LETTERS[randomInt(LETTERS.length)]).join("");
}

export async function isMember(crewId: string, guestId: string) {
  const [row] = await getDb()
    .select({ crewId: crewMembers.crewId })
    .from(crewMembers)
    .where(and(eq(crewMembers.crewId, crewId), eq(crewMembers.guestId, guestId)))
    .limit(1);
  return row !== undefined;
}

/** The crew if this guest may see it. The Demo crew has only invented people, so anyone may look. */
export async function readableCrew(crewId: string, guestId: string) {
  if (!z.uuid().safeParse(crewId).success) return null;
  const [crew] = await getDb().select().from(crews).where(eq(crews.id, crewId)).limit(1);
  if (!crew) return null;
  return crew.isDemo || (await isMember(crewId, guestId)) ? crew : null;
}

/** The same session and crew always give the same post id, so a retry cannot post twice. */
export function effortPostId(sessionId: string, crewId: string) {
  const hex = createHash("sha256").update(`${sessionId}:${crewId}`).digest("hex");
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-8${hex.slice(13, 16)}-8${hex.slice(17, 20)}-${hex.slice(20, 32)}`;
}

/** Midnight in India, where the first crews are. Used for "moved the crew today". */
export function startOfDay(now = Date.now()) {
  const day = 24 * 60 * 60 * 1000;
  const india = 5.5 * 60 * 60 * 1000;
  return new Date(Math.floor((now + india) / day) * day - india);
}
