// Everything personal that stays on this phone: profile answers, check-ins, cycle and
// water. It lives in localStorage and has no network code. The only fields that ever
// leave are nickname, colour and level, and only through toServerProfile below.
import { useSyncExternalStore } from "react";
import type { Equipment } from "@/data/exercises";
import type { CheckIn, GoEasy, Level } from "./plan";
import type { ChatMessage } from "./coach";
import { DEFAULT_GLASSES } from "./rules";

export const COLOURS = ["workout", "meals", "crew", "water", "mood"] as const;
export type Colour = (typeof COLOURS)[number];

export type Profile = {
  nickname: string;
  colour: Colour;
  level: Level;
  daysPerWeek: number;
  minutes: number;
  equipment: Equipment[];
  goEasy: GoEasy[];
  age: number | null;
  heightCm: number | null;
  weightKg: number | null;
  cycleOn: boolean;
};

export type Day = {
  checkIn: CheckIn;
  /** What they chose under "Not today". */
  choice: "normal" | "short" | "rest";
  feelFine: boolean;
  glasses: number;
  sessionsDone: number;
};

export type Device = {
  profile: Profile | null;
  /** One entry per date, such as "2026-12-30". */
  days: Record<string, Day>;
  /** First day of the last cycle, and which of its days feel tough (1 is the first). */
  cycle: { startDate: string | null; toughDays: number[] };
  water: { goal: number; remind: boolean; lastGlassAt: number };
  /** Total sessions this phone knows about. It only goes up. */
  showUps: number;
  lastSession: (SessionResult & { at: number; saved: boolean }) | null;
  /** Finished sessions the server has not confirmed yet. */
  pending: PendingSession[];
  /** The coach chat. */
  chat: ChatMessage[];
};

export type SessionResult = { id: string; effort: number; moves: number; comeback: boolean };

export type PendingSession = {
  id: string;
  finishedAt: number;
  seconds: number;
  done: { exerciseId: string; count: number }[];
};

/** What "Skip, just start me off" uses: a beginner, 10 minutes, no equipment. */
export const STARTER_PROFILE: Profile = {
  nickname: "",
  colour: "workout",
  level: "new",
  daysPerWeek: 3,
  minutes: 10,
  equipment: [],
  goEasy: [],
  age: null,
  heightCm: null,
  weightKg: null,
  cycleOn: false,
};

export const EMPTY_DAY: Day = { checkIn: {}, choice: "normal", feelFine: false, glasses: 0, sessionsDone: 0 };

const EMPTY: Device = {
  profile: null,
  days: {},
  cycle: { startDate: null, toughDays: [1, 2] },
  water: { goal: DEFAULT_GLASSES, remind: false, lastGlassAt: 0 },
  showUps: 0,
  lastSession: null,
  pending: [],
  chat: [],
};

/** The only profile fields the server may see. */
export function toServerProfile({ nickname, colour, level }: Profile) {
  return { nickname: nickname || null, avatarColour: colour, level };
}

// ---- Storage ----

const KEY = "reproad.device";
const listeners = new Set<() => void>();
let current: Device | undefined;

function read(): Device {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as Partial<Device> | null;
    return { ...EMPTY, ...saved };
  } catch {
    return EMPTY; // storage is blocked or the saved text is broken
  }
}

export function getDevice() {
  return (current ??= read());
}

export function updateDevice(change: (device: Device) => Device) {
  current = change(getDevice());
  try {
    localStorage.setItem(KEY, JSON.stringify(current));
  } catch {
    // Private mode can block storage. The app still works until the tab closes.
  }
  listeners.forEach((listener) => listener());
}

/** Saves the name used in crews. Someone who joins by link starts with the beginner answers. */
export function saveNickname(nickname: string) {
  updateDevice((device) => ({ ...device, profile: { ...(device.profile ?? STARTER_PROFILE), nickname } }));
}

/** Removes everything this app has saved in the browser. */
export function clearDevice() {
  for (const store of [localStorage, sessionStorage]) {
    Object.keys(store)
      .filter((key) => key.startsWith("reproad."))
      .forEach((key) => store.removeItem(key));
  }
}

export function updateDay(date: string, change: Partial<Day>) {
  updateDevice((device) => ({
    ...device,
    days: { ...device.days, [date]: { ...EMPTY_DAY, ...device.days[date], ...change } },
  }));
}

function subscribe(listener: () => void) {
  // Another tab changed something: read it again.
  const reload = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    current = undefined;
    listener();
  };
  listeners.add(listener);
  window.addEventListener("storage", reload);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", reload);
  };
}

/** Null while the page is still loading, because the server cannot see this data. */
export function useDevice(): Device | null {
  return useSyncExternalStore(subscribe, getDevice, () => null);
}
