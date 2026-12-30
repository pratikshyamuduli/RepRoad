// Tells us if the app can reach the database and if the tables exist.
import { connection } from "next/server";
import { getDb } from "@/db";
import { guests } from "@/db/schema";

export async function GET() {
  await connection(); // run on every request, never at build time

  if (!process.env.DATABASE_URL) {
    return Response.json({ ok: false, database: "not configured" }, { status: 503 });
  }
  try {
    await getDb().select({ id: guests.id }).from(guests).limit(1);
    return Response.json({ ok: true, database: "connected" });
  } catch (error) {
    // Details go to the server log only. They can contain connection information.
    console.error("Health check failed", error);
    return Response.json(
      { ok: false, database: "not reachable, or the tables are missing" },
      { status: 503 },
    );
  }
}
