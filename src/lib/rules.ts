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

// ---- Water ----
export const DEFAULT_GLASSES = 8; // a simple default, not medical advice
export const WATER_NUDGE_MINUTES = 60;

// ---- Support ----
export const LOW_MOOD_CHECK_INS = 3; // in a row, before we show the support screen
