// Every table the server keeps. Age, height, weight, cycle, mood, water and meals
// are NOT here on purpose: they stay on the phone (SPEC.md section 5).
import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core";

const id = () => uuid("id").primaryKey().defaultRandom();
const createdAt = (name = "created_at") => timestamp(name, { withTimezone: true }).notNull().defaultNow();
/** Points at a guest. The row is deleted together with that guest. */
const guestRef = (name = "guest_id") =>
  uuid(name)
    .notNull()
    .references(() => guests.id, { onDelete: "cascade" });

// ---- People ----

export const guests = pgTable("guests", {
  id: id(),
  tokenHash: text("token_hash").notNull().unique(),
  nickname: text("nickname"),
  avatarColour: text("avatar_colour"),
  level: text("level", { enum: ["new", "some", "back", "regular"] }),
  isDemo: boolean("is_demo").notNull().default(false),
  createdAt: createdAt(),
});

export const blocks = pgTable(
  "blocks",
  {
    blockerId: guestRef("blocker_id"),
    blockedId: guestRef("blocked_id"),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.blockerId, t.blockedId] })],
);

// ---- Roads and crews ----

export const roads = pgTable("roads", {
  id: text("id").primaryKey(), // for example "puri"
  name: text("name").notNull(),
  lengthMoves: integer("length_moves").notNull(),
  stops: jsonb("stops").$type<{ name: string; atMoves: number }[]>().notNull(),
});

export const crews = pgTable("crews", {
  id: id(),
  code: text("code").notNull().unique(), // 6 letters, used in /join/CODE
  name: text("name").notNull(),
  roadId: text("road_id")
    .notNull()
    .references(() => roads.id),
  // The crew stays when the person who made it leaves.
  createdBy: uuid("created_by").references(() => guests.id, { onDelete: "set null" }),
  isDemo: boolean("is_demo").notNull().default(false),
  createdAt: createdAt(),
});

const crewRef = () =>
  uuid("crew_id")
    .notNull()
    .references(() => crews.id, { onDelete: "cascade" });

export const crewMembers = pgTable(
  "crew_members",
  {
    crewId: crewRef(),
    guestId: guestRef(),
    joinedAt: createdAt("joined_at"),
  },
  (t) => [
    primaryKey({ columns: [t.crewId, t.guestId] }),
    index("crew_members_guest_idx").on(t.guestId),
  ],
);

export const postcards = pgTable(
  "postcards",
  {
    id: id(),
    crewId: crewRef(),
    stopIndex: integer("stop_index").notNull(),
    unlockedAt: createdAt("unlocked_at"),
  },
  (t) => [unique("postcards_once").on(t.crewId, t.stopIndex)],
);

// ---- Sessions and moves ----

export const sessions = pgTable(
  "sessions",
  {
    // Made on the phone. A retry sends the same id, so it can never count twice.
    id: uuid("id").primaryKey(),
    guestId: guestRef(),
    kind: text("kind", { enum: ["workout", "breathing", "race"] }).notNull(),
    exercises: jsonb("exercises")
      .$type<{ exerciseId: string; count: number; unit: "reps" | "seconds" }[]>()
      .notNull(),
    moves: integer("moves").notNull(), // worked out by the server
    seconds: integer("seconds").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("sessions_guest_idx").on(t.guestId, t.createdAt)],
);

/** A crew's position is the sum of its rows here. There is no total to edit. */
export const movesLedger = pgTable(
  "moves_ledger",
  {
    id: id(),
    crewId: crewRef(),
    // When a guest deletes everything, their name goes but the crew's road never
    // moves backwards. That is why these two become empty instead of deleting the row.
    guestId: uuid("guest_id").references(() => guests.id, { onDelete: "set null" }),
    sessionId: uuid("session_id").references(() => sessions.id, { onDelete: "set null" }),
    moves: integer("moves").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    unique("ledger_session_once_per_crew").on(t.sessionId, t.crewId),
    index("ledger_crew_idx").on(t.crewId, t.createdAt),
  ],
);

// ---- Posts ----

export const posts = pgTable(
  "posts",
  {
    id: id(),
    guestId: guestRef(),
    // Empty means the public World feed.
    crewId: uuid("crew_id").references(() => crews.id, { onDelete: "cascade" }),
    kind: text("kind", { enum: ["post", "effort"] }).notNull().default("post"),
    caption: text("caption"),
    photoUrl: text("photo_url"),
    sessionId: uuid("session_id").references(() => sessions.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [
    index("posts_feed_idx").on(t.crewId, t.createdAt),
    index("posts_guest_idx").on(t.guestId),
  ],
);

const postRef = () =>
  uuid("post_id")
    .notNull()
    .references(() => posts.id, { onDelete: "cascade" });

export const comments = pgTable(
  "comments",
  {
    id: id(),
    postId: postRef(),
    guestId: guestRef(),
    body: text("body").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("comments_post_idx").on(t.postId, t.createdAt)],
);

export const cheers = pgTable(
  "cheers",
  {
    postId: postRef(),
    guestId: guestRef(),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.postId, t.guestId] })],
);

export const reports = pgTable(
  "reports",
  {
    id: id(),
    postId: postRef(),
    reporterId: guestRef("reporter_id"),
    reason: text("reason"),
    createdAt: createdAt(),
  },
  (t) => [unique("reports_once").on(t.postId, t.reporterId)],
);

export const nudges = pgTable(
  "nudges",
  {
    id: id(),
    crewId: crewRef(),
    fromId: guestRef("from_id"),
    toId: guestRef("to_id"),
    lineId: text("line_id").notNull(), // one of our kind prepared lines, never free text
    day: date("day").notNull(),
    createdAt: createdAt(),
  },
  (t) => [
    unique("nudges_one_per_day").on(t.fromId, t.toId, t.day),
    index("nudges_to_idx").on(t.toId, t.day),
  ],
);

// ---- Rep Race ----

export const races = pgTable("races", {
  id: id(),
  code: text("code").notNull().unique(),
  exerciseId: text("exercise_id").notNull(),
  createdBy: uuid("created_by").references(() => guests.id, { onDelete: "set null" }),
  startsAt: timestamp("starts_at", { withTimezone: true }), // empty until both people are ready
  createdAt: createdAt(),
});

export const raceEntries = pgTable(
  "race_entries",
  {
    id: id(),
    raceId: uuid("race_id")
      .notNull()
      .references(() => races.id, { onDelete: "cascade" }),
    guestId: guestRef(),
    count: integer("count").notNull().default(0),
    // Seconds from the start for each rep, so a run can be replayed as "recorded".
    repTimes: jsonb("rep_times").$type<number[]>().notNull().default([]),
    finishedAt: timestamp("finished_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [unique("race_entries_once").on(t.raceId, t.guestId)],
);

// ---- AI limits ----

/** Requests per guest per day. The global daily count is the sum for that day. */
export const aiUsage = pgTable(
  "ai_usage",
  {
    id: id(),
    // Kept without a name after a delete, so deleting cannot reset the global limit.
    guestId: uuid("guest_id").references(() => guests.id, { onDelete: "set null" }),
    day: date("day").notNull(),
    count: integer("count").notNull().default(0),
  },
  (t) => [
    unique("ai_usage_guest_day").on(t.guestId, t.day),
    index("ai_usage_day_idx").on(t.day),
  ],
);

export type Guest = typeof guests.$inferSelect;
