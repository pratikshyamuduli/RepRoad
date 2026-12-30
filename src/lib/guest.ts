// Guest identity without a login. A random token sits in an httpOnly cookie and
// the database keeps only its hash, so a leaked database cannot be used to sign in.
import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { eq } from "drizzle-orm";
import { cookies } from "next/headers";
import { getDb } from "@/db";
import { guests, type Guest } from "@/db/schema";

const COOKIE = "reproad_guest";
const ONE_YEAR = 60 * 60 * 24 * 365;

function hash(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

/** The guest this cookie belongs to, or null. Every write must check this. */
export async function getGuest(): Promise<Guest | null> {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [guest] = await getDb()
    .select()
    .from(guests)
    .where(eq(guests.tokenHash, hash(token)))
    .limit(1);
  return guest ?? null;
}

/** Deletes the guest. Their sessions, posts and memberships go with the row (see schema.ts). */
export async function deleteGuest() {
  const guest = await getGuest();
  if (guest) await getDb().delete(guests).where(eq(guests.id, guest.id));
  (await cookies()).delete(COOKIE);
}

/** Same as getGuest, but makes a new guest when there is none. Route handlers only. */
export async function getOrCreateGuest(): Promise<Guest> {
  const existing = await getGuest();
  if (existing) return existing;

  const token = randomBytes(32).toString("base64url");
  const [guest] = await getDb()
    .insert(guests)
    .values({ tokenHash: hash(token) })
    .returning();

  (await cookies()).set(COOKIE, token, {
    httpOnly: true,
    // Local development runs on http, where some browsers drop secure cookies.
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: ONE_YEAR,
  });
  return guest;
}
