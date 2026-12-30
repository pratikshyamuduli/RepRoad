import { describe, expect, it } from "vitest";
import { EMPTY_DAY, STARTER_PROFILE, toServerProfile, type Day, type Device } from "./device";
import { cycleDay, dateKey, hasLowMoodRun, needsGentleStart, planForToday } from "./today";

const moodDay = (mood?: "low" | "okay"): Day => ({ ...EMPTY_DAY, checkIn: { mood } });

describe("privacy", () => {
  it("sends only nickname, colour and level to the server", () => {
    const profile = { ...STARTER_PROFILE, nickname: "Asha", age: 20, heightCm: 160, weightKg: 60, goEasy: ["heart" as const], cycleOn: true };
    expect(toServerProfile(profile)).toEqual({ nickname: "Asha", avatarColour: "workout", level: "new" });
  });
});

describe("low mood run", () => {
  it("needs 3 low check-ins in a row, and skipped days do not count", () => {
    expect(hasLowMoodRun({ "2026-12-28": moodDay("low"), "2026-12-30": moodDay("low") })).toBe(false);
    expect(hasLowMoodRun({ "2026-12-20": moodDay("low"), "2026-12-25": moodDay(), "2026-12-28": moodDay("low"), "2026-12-30": moodDay("low") })).toBe(true);
    expect(hasLowMoodRun({ "2026-12-27": moodDay("low"), "2026-12-28": moodDay("okay"), "2026-12-29": moodDay("low"), "2026-12-30": moodDay("low") })).toBe(false);
  });
});

describe("dates and cycle", () => {
  it("uses the local date, also just after midnight", () => {
    expect(dateKey(new Date(2026, 0, 5, 0, 1))).toBe("2026-01-05");
  });

  it("counts the start date as day 1, across months, and ignores future dates", () => {
    expect(cycleDay("2026-12-30", "2026-12-30")).toBe(1);
    expect(cycleDay("2026-12-30", "2027-01-02")).toBe(4);
    expect(cycleDay("2026-12-31", "2026-12-30")).toBeNull();
    expect(cycleDay(null, "2026-12-30")).toBeNull();
  });

  it("is gentler on a tough day only when cycle-aware sessions are on", () => {
    const device: Device = { profile: null, days: {}, cycle: { startDate: "2026-12-29", toughDays: [2] }, water: { goal: 8, remind: false, lastGlassAt: 0 }, showUps: 0, lastSession: null, pending: [], chat: [] };
    const minutes = (cycleOn: boolean, date = "2026-12-30") =>
      planForToday(device, { ...STARTER_PROFILE, cycleOn }, EMPTY_DAY, date, 0).minutes;
    expect(minutes(true)).toBeLessThan(minutes(false));
    expect(minutes(true, "2026-12-31")).toBe(minutes(false));
  });
});

describe("gentle start", () => {
  it("is off when the optional answers are empty", () => {
    expect(needsGentleStart(STARTER_PROFILE)).toBe(false);
    expect(needsGentleStart({ ...STARTER_PROFILE, weightKg: 100 })).toBe(false);
    expect(needsGentleStart({ ...STARTER_PROFILE, age: 65 })).toBe(true);
  });
});
