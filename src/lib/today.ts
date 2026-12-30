// Joins what the phone knows (profile, check-in, cycle) into the input for plan.ts.
import type { Day, Device, Profile } from "./device";
import { makePlan, type CheckIn, type Plan } from "./plan";
import { LOW_MOOD_CHECK_INS } from "./rules";

const DAY_MS = 24 * 60 * 60 * 1000;

/** The local date as "2026-12-30". */
export function dateKey(date = new Date()) {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${String(date.getDate()).padStart(2, "0")}`;
}

/** Whole days since 1970 for a date key. Also used as the seed, so moves change daily. */
export function dayNumber(date: string) {
  return Math.floor(Date.parse(`${date}T00:00:00Z`) / DAY_MS);
}

export function greeting(name: string, hour = new Date().getHours()) {
  const words = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  return name ? `${words}, ${name}` : words;
}

/** Day 1 is the logged start date. Null when nothing is logged or it is in the future. */
export function cycleDay(startDate: string | null, date: string) {
  if (!startDate) return null;
  const day = dayNumber(date) - dayNumber(startDate) + 1;
  return day >= 1 ? day : null;
}

/**
 * Age, height and weight are used for this one thing: a softer start.
 * We never show the result or comment on the body.
 */
export function needsGentleStart({ age, heightCm, weightKg }: Profile) {
  const older = age !== null && age >= 60;
  const ratio = heightCm && weightKg ? weightKg / (heightCm / 100) ** 2 : 0;
  return older || ratio >= 30;
}

export function planForToday(device: Device, profile: Profile, day: Day, date: string, showUps: number): Plan {
  const cycle = profile.cycleOn ? cycleDay(device.cycle.startDate, date) : null;
  return makePlan({
    level: profile.level,
    minutes: profile.minutes,
    equipment: profile.equipment,
    goEasy: profile.goEasy,
    gentleStart: needsGentleStart(profile),
    checkIn: day.checkIn,
    toughDay: cycle !== null && device.cycle.toughDays.includes(cycle),
    feelFine: day.feelFine,
    short: day.choice === "short",
    showUps,
    seed: dayNumber(date),
  });
}

export function isCheckInDone({ mood, energy, sleep, stress }: CheckIn) {
  return Boolean(mood && energy && sleep && stress);
}

/** True when the latest check-ins, today included, all had a low mood. */
export function hasLowMoodRun(days: Record<string, Day>) {
  const moods = Object.keys(days)
    .sort()
    .map((date) => days[date].checkIn.mood)
    .filter(Boolean)
    .slice(-LOW_MOOD_CHECK_INS);
  return moods.length === LOW_MOOD_CHECK_INS && moods.every((mood) => mood === "low");
}
