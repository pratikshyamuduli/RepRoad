// Every number you may want to tune, in one place.

// ---- Session length ----
export const MINUTE_CHOICES = [5, 10, 15, 20] as const;
export const SHORT_MINUTES = 2; // the "Not today" version
export const GENTLE_MAX_MINUTES = 10; // heart, breathing, pregnancy, recovering
export const EXTRA_MINUTES = 2; // added on a high-energy day

// ---- How hard a session is ----
/** Strength step a person starts at: 0 light, 1 medium, 2 strong. */
export const START_STEP = { new: 0, back: 0, some: 1, regular: 2 } as const;
/** Sessions needed to go up one step. Coming back climbs faster than new. */
export const SESSIONS_PER_STEP = { new: 6, back: 2, some: 8, regular: 8 } as const;
export const MAX_ROUNDS = [3, 4, 5] as const; // by step
export const LIGHTER_DAY = 0.75; // share of the normal reps on a tired day

// ---- Timing ----
export const SECONDS_PER_REP = 3;
export const MIN_REST_SECONDS = 5;

export const GET_READY_SECONDS = 3; // before every timed move

// ---- Moves ----
export const MOVES_PER_REP = 1;
export const SECONDS_PER_MOVE = 5; // holds, stretches and breathing
export const SHOW_UP_MOVES = 20; // the same for everyone who finishes
export const COMEBACK_DAYS = 3;
export const COMEBACK_TIMES = 2;
export const MAX_MOVES_PER_MINUTE = 60; // above this the count is not believable

const DAY_MS = 24 * 60 * 60 * 1000;

/** True when the last session was 3 or more days ago. A first session is not a comeback. */
export function isComeback(lastAt: number | null, now: number) {
  return lastAt !== null && now - lastAt >= COMEBACK_DAYS * DAY_MS;
}

export type DoneMove = { count: number; unit: "reps" | "seconds" };

/** Moves for one session. The phone shows this and the server works it out again. */
export function countMoves(done: DoneMove[], seconds: number, comeback: boolean) {
  const effort = done.reduce(
    (sum, d) => sum + (d.unit === "reps" ? d.count * MOVES_PER_REP : Math.floor(d.count / SECONDS_PER_MOVE)),
    0,
  );
  const believable = Math.max(1, Math.ceil(seconds / 60)) * MAX_MOVES_PER_MINUTE;
  const base = Math.min(effort, believable);
  return { effort: base, total: (base + SHOW_UP_MOVES) * (comeback ? COMEBACK_TIMES : 1) };
}

// ---- Crews ----
export const MAX_CREW_MEMBERS = 8;
export const MAX_CREWS_EACH = 10;

// ---- Coach ----
export const AI_MESSAGES_EACH = 20; // per guest per day
export const AI_MESSAGES_ALL = 500; // everyone together per day
export const CHAT_SENT = 10; // latest messages the coach sees
export const CHAT_KEPT = 40; // messages kept on the phone
export const MESSAGE_LENGTH = 500;

// ---- Water ----
export const DEFAULT_GLASSES = 8; // a simple default, not medical advice
export const WATER_NUDGE_MINUTES = 60;

// ---- Support ----
export const LOW_MOOD_CHECK_INS = 3; // in a row, before we show the support screen
