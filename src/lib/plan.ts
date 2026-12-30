// Builds today's session. A pure function: same input, same plan. No AI, no storage,
// no network. The safety rules live in isAllowed, and plan.test.ts tries every mix of them.
import { EXERCISES, EXERCISE_BY_ID, type Area, type Equipment, type Exercise } from "@/data/exercises";
import {
  EXTRA_MINUTES,
  GENTLE_MAX_MINUTES,
  LIGHTER_DAY,
  MAX_ROUNDS,
  MIN_REST_SECONDS,
  SECONDS_PER_REP,
  SESSIONS_PER_STEP,
  SHORT_MINUTES,
  START_STEP,
} from "./rules";

export type Level = "new" | "some" | "back" | "regular";
/** Conditions where we only offer breathing, gentle mobility and easy walking. */
export type Condition = "breathing" | "heart" | "pregnancy" | "recovering";
/** "private" is "Prefer not to say": we simply stay low impact. */
export type GoEasy = Area | Condition | "private";

export type CheckIn = {
  mood?: "low" | "okay" | "good";
  energy?: "low" | "okay" | "high";
  sleep?: "poor" | "okay" | "good";
  stress?: "low" | "some" | "high";
};

export type PlanInput = {
  level: Level;
  minutes: number;
  equipment: Equipment[];
  goEasy: GoEasy[];
  /** Start softly because of age, height or weight. Worked out on the phone. */
  gentleStart: boolean;
  checkIn: CheckIn;
  /** Today is a cycle day the person marked as tough. */
  toughDay: boolean;
  /** "I feel fine, normal session." Never switches off the go-easy rules. */
  feelFine: boolean;
  /** The 2-minute version from "Not today". */
  short: boolean;
  showUps: number;
  /** Changes every day, so the moves change too. */
  seed: number;
};

export type PlannedMove = { exercise: Exercise; amount: number };

export type Plan = {
  minutes: number;
  warmUp: PlannedMove;
  moves: PlannedMove[];
  coolDown: PlannedMove;
  rounds: number;
  restSeconds: number;
  /** One line that explains the choice. */
  why: string;
  /** How today differs from the normal session. */
  change: "none" | "shorter" | "lighter" | "longer";
  offerBreathing: boolean;
  seeDoctor: boolean;
  step: 0 | 1 | 2;
  lowImpact: boolean;
};

const CONDITIONS: GoEasy[] = ["breathing", "heart", "pregnancy", "recovering"];
const AREAS: GoEasy[] = ["knees", "back", "shoulders", "wrists"];

export const DOCTOR_LINE = "Check with your doctor before you start. We'll keep things gentle.";
export const STOP_LINE = "Stop if you feel pain, dizzy or short of breath.";

/** The safety rules. Everything that suggests a move must pass through here. */
export function isAllowed(exercise: Exercise, goEasy: GoEasy[], equipment: Equipment[]) {
  if (exercise.needs && !equipment.includes(exercise.needs)) return false;
  if (goEasy.length > 0 && exercise.impact === "high") return false;
  if (exercise.loads.some((area) => goEasy.includes(area))) return false;
  if (goEasy.some((item) => CONDITIONS.includes(item)) && !exercise.gentle) return false;
  return true;
}

export function makePlan(input: PlanInput): Plan {
  const { goEasy, equipment, seed } = input;
  const gentleOnly = goEasy.some((item) => CONDITIONS.includes(item));
  const today = readToday(input);
  const softer = today.change === "shorter" || today.change === "lighter";
  const step = strengthStep(input);

  let minutes = gentleOnly ? Math.min(input.minutes, GENTLE_MAX_MINUTES) : input.minutes;
  if (today.change === "shorter") minutes = Math.max(3, Math.round(minutes / 2));
  if (today.change === "longer") minutes += EXTRA_MINUTES;
  if (input.short) minutes = SHORT_MINUTES;

  // 1. Which moves can this person have today?
  const lowImpact = softer || input.gentleStart || input.short;
  const allowed = EXERCISES.filter(
    (e) => isAllowed(e, goEasy, equipment) && e.fromStep <= step && !(lowImpact && e.impact === "high"),
  );

  // 2. Pick a warm-up, a cool-down and 3 to 5 moves.
  const warmUp = rotate(allowed.filter((e) => e.phase === "warm-up"), seed)[0];
  const coolDown = rotate(allowed.filter((e) => e.phase === "cool-down"), seed)[0];
  const count = minutes <= 5 ? 3 : minutes <= 12 ? 4 : 5;
  const picked = pickMoves(allowed.filter((e) => e !== warmUp && e !== coolDown), count, seed);

  // 3. Fit them into the time. What is left over becomes rest.
  const total = minutes * 60;
  const edge = toFive(Math.min(90, Math.max(20, total * 0.15)));
  const mainTime = total - edge * 2;
  const oneRound = sum(picked.map((e) => workSeconds(e, e.amount[step]) + MIN_REST_SECONDS));
  const rounds = Math.min(MAX_ROUNDS[step], Math.max(1, Math.floor(mainTime / oneRound)));
  const scale = Math.min(1, mainTime / oneRound) * (softer ? LIGHTER_DAY : 1);
  const moves = picked.map((exercise) => ({ exercise, amount: scaled(exercise, step, scale) }));
  const work = rounds * sum(moves.map((m) => workSeconds(m.exercise, m.amount)));

  return {
    minutes,
    warmUp: { exercise: warmUp, amount: edge },
    moves,
    coolDown: { exercise: coolDown, amount: edge },
    rounds,
    restSeconds: Math.floor((mainTime - work) / (rounds * moves.length)),
    why: explain(input, today.why, gentleOnly),
    change: input.short ? "none" : today.change,
    offerBreathing: today.change === "shorter",
    seeDoctor: gentleOnly,
    step,
    lowImpact,
  };
}

/**
 * The easier or harder version of a move, or null. It follows the chain until it finds
 * one this person is allowed to do, so a swap can never break the safety rules.
 */
export function swapMove(
  from: PlannedMove,
  way: "easier" | "harder",
  person: { goEasy: GoEasy[]; equipment: Equipment[] },
  plan: Pick<Plan, "step" | "lowImpact">,
): PlannedMove | null {
  let next = EXERCISE_BY_ID.get(from.exercise[way] ?? "");
  while (next) {
    const tooHard = plan.lowImpact && next.impact === "high";
    if (!tooHard && isAllowed(next, person.goEasy, person.equipment)) {
      // Keep the size of today's session: a lighter day stays lighter after a swap.
      const share = from.amount / from.exercise.amount[plan.step];
      return { exercise: next, amount: scaled(next, plan.step, share) };
    }
    next = EXERCISE_BY_ID.get(next[way] ?? "");
  }
  return null;
}

/** Turns the check-in and the cycle day into one change, with the reason in words. */
function readToday(input: PlanInput): { change: Plan["change"]; why: string | null } {
  const { mood, energy, sleep, stress } = input.checkIn;
  const reasons = [
    energy === "low" && "your energy is low",
    stress === "high" && "your stress is high",
    mood === "low" && "you're feeling low",
    input.toughDay && "you marked this as a tough day",
  ].filter((reason) => reason !== false);
  const canAddMore = input.goEasy.length === 0 && !input.gentleStart;

  if (input.feelFine) {
    return { change: "none", why: "You said you feel fine, so this is your normal session." };
  }
  if (reasons.length > 0) {
    return { change: "shorter", why: `Short and gentle today, because ${joinWords(reasons, "and")}.` };
  }
  if (sleep === "poor") {
    return { change: "lighter", why: "Fewer reps and no jumping today, because you slept badly." };
  }
  if (energy === "high" && canAddMore) {
    return { change: "longer", why: `You have energy today, so we added ${EXTRA_MINUTES} minutes.` };
  }
  if (mood || energy || sleep || stress) {
    return { change: "none", why: "You're doing okay today, so this is your normal session." };
  }
  return { change: "none", why: null };
}

function explain(input: PlanInput, todayWhy: string | null, gentleOnly: boolean) {
  const areas = input.goEasy.filter((item) => AREAS.includes(item));
  const first = input.short ? "Two minutes still counts as showing up." : todayWhy;

  let care: string | null = null;
  if (gentleOnly) care = "Only gentle moves, because of what you asked us to go easy on.";
  else if (areas.length > 0) {
    care = `No jumping, because you asked us to go easy on your ${joinWords(areas, "and")}.`;
  } else if (input.goEasy.length > 0) care = "No jumping, to keep things easy on your body.";

  if (first || care) return [first, care].filter(Boolean).join(" ");
  if (input.gentleStart) return "Low-impact moves to start with, and a calm pace.";
  return {
    new: "You're new to this, so we start light.",
    back: "Welcome back. We start light and build up quickly.",
    some: "A steady session, because you have some experience.",
    regular: "A full session, because you train regularly.",
  }[input.level];
}

function strengthStep({ level, gentleStart, showUps }: PlanInput): 0 | 1 | 2 {
  const from = gentleStart ? "new" : level;
  const step = START_STEP[from] + Math.floor(showUps / SESSIONS_PER_STEP[from]);
  return Math.min(2, step) as 0 | 1 | 2;
}

/** One move from each muscle group first, then whatever is left. */
function pickMoves(options: Exercise[], count: number, seed: number) {
  const main = rotate(options.filter((e) => e.phase === "main"), seed);
  const gentle = rotate(options.filter((e) => e.phase !== "main"), seed);
  const picked: Exercise[] = [];
  for (const e of main) {
    if (picked.length < count && !picked.some((p) => p.group === e.group)) picked.push(e);
  }
  for (const e of [...main, ...gentle]) {
    if (picked.length < count && !picked.includes(e)) picked.push(e);
  }
  return picked;
}

function scaled(exercise: Exercise, step: 0 | 1 | 2, scale: number) {
  const amount = exercise.amount[step] * scale;
  return exercise.unit === "seconds" ? Math.max(10, toFive(amount)) : Math.max(3, Math.floor(amount));
}

function workSeconds(exercise: Exercise, amount: number) {
  return exercise.unit === "seconds" ? amount : amount * SECONDS_PER_REP;
}

function rotate<T>(list: T[], seed: number) {
  const start = list.length ? seed % list.length : 0;
  return [...list.slice(start), ...list.slice(0, start)];
}

function joinWords(words: string[], last: string) {
  if (words.length < 2) return words.join("");
  return `${words.slice(0, -1).join(", ")} ${last} ${words.at(-1)}`;
}

const sum = (numbers: number[]) => numbers.reduce((a, b) => a + b, 0);
const toFive = (seconds: number) => Math.floor(seconds / 5) * 5;
