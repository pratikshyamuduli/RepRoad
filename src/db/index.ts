// Database connection. It is made on first use, so the build works without DATABASE_URL.
import "server-only";
import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

function connect(url: string) {
  return drizzle(neon(url), { schema });
}

let db: ReturnType<typeof connect> | undefined;

export function getDb() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is not set");
  db ??= connect(url);
  return db;
}
