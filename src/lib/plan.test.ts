import { describe, expect, it } from "vitest";
import { EXERCISES, EXERCISE_BY_ID, type Equipment } from "@/data/exercises";
import { makePlan, type GoEasy, type Level, type Plan, type PlanInput } from "./plan";
import { SECONDS_PER_REP } from "./rules";

const LEVELS: Level[] = ["new", "some", "back", "regular"];
const AREAS = ["knees", "back", "shoulders", "wrists"] as const;
const CONDITIONS = ["breathing", "heart", "pregnancy", "recovering"] as const;
const EVERYTHING: GoEasy[] = [...AREAS, ...CONDITIONS, "private"];
const ALL_EQUIPMENT: Equipment[] = ["chair", "dumbbells"];

const plan = (changes: Partial<PlanInput> = {}) =>
  makePlan({
    level: "new", minutes: 10, equipment: [], goEasy: [], gentleStart: false, checkIn: {},
    toughDay: false, feelFine: false, short: false, showUps: 0, seed: 0, ...changes,
  });

const allMoves = (p: Plan) => [p.warmUp, ...p.moves, p.coolDown];
const mixes = <T>(items: readonly T[]) =>
  Array.from({ length: 2 ** items.length }, (_, bits) => items.filter((_, i) => bits & (1 << i)));

/** Every go-easy mix, at the strongest settings, on many days. */
function everyPlan(check: (p: Plan, input: Partial<PlanInput>) => void) {
  for (const goEasy of mixes(EVERYTHING)) {
    for (const level of LEVELS) {
      for (const equipment of [[], ALL_EQUIPMENT]) {
        for (const minutes of [5, 10, 20]) {
          for (const short of [false, true]) {
            for (let seed = 0; seed < 7; seed++) {
              // feelFine and a high step must never switch the safety rules off.
              const input = { goEasy, level, equipment, minutes, short, seed, showUps: 50, feelFine: seed % 2 === 0 };
              check(plan(input), input);
            }
          }
        }
      }
    }
  }
}

describe("safety, for every mix of go-easy answers", () => {
  it("never gives a move that loads a go-easy area, and never high impact", () => {
    const broken: string[] = [];
    everyPlan((p, { goEasy = [] }) => {
      for (const { exercise: e } of allMoves(p)) {
        if (e.loads.some((area) => goEasy.includes(area))) broken.push(`${goEasy}: ${e.id}`);
        if (goEasy.length > 0 && e.impact === "high") broken.push(`${goEasy}: ${e.id} is high impact`);
      }
    });
    expect(broken).toEqual([]);
  });

  it("gives only gentle moves for heart, breathing, pregnancy and recovering", () => {
    const broken: string[] = [];
    everyPlan((p, { goEasy = [] }) => {
      const condition = CONDITIONS.some((c) => goEasy.includes(c));
      if (p.seeDoctor !== condition) broken.push(`${goEasy}: doctor line`);
      if (condition && allMoves(p).some((m) => !m.exercise.gentle)) broken.push(`${goEasy}: not gentle`);
      if (condition && p.minutes > 10) broken.push(`${goEasy}: too long`);
    });
    expect(broken).toEqual([]);
  });

  it("always has 3 to 5 different moves, fits the time and uses only owned equipment", () => {
    const broken: string[] = [];
    everyPlan((p, input) => {
      const ids = allMoves(p).map((m) => m.exercise.id);
      const work = p.moves.reduce((t, m) => t + (m.exercise.unit === "reps" ? m.amount * SECONDS_PER_REP : m.amount), 0);
      const total = p.warmUp.amount + p.coolDown.amount + p.rounds * (work + p.restSeconds * p.moves.length);
      if (p.moves.length < 3 || p.moves.length > 5 || new Set(ids).size !== ids.length) broken.push(`moves ${ids}`);
      if (p.restSeconds < 0 || total > p.minutes * 60 || total < p.minutes * 60 - 60) broken.push(`time ${total} ${p.minutes}`);
      if (allMoves(p).some((m) => m.exercise.needs && !input.equipment?.includes(m.exercise.needs))) broken.push("equipment");
    });
    expect(broken).toEqual([]);
  });

  it("gentle moves in the library are low impact, need nothing and are never strength moves", () => {
    for (const e of EXERCISES.filter((x) => x.gentle)) {
      expect(e.impact).toBe("low");
      expect(e.needs).toBeNull();
      expect(["mobility", "breathing"]).toContain(e.group);
    }
  });
});

describe("level", () => {
  it("starts light for new and coming back, on every day", () => {
    for (const level of ["new", "back"] as const) {
      for (let seed = 0; seed < 30; seed++) {
        for (const { exercise, amount } of plan({ level, seed, equipment: ALL_EQUIPMENT }).moves) {
          expect(exercise.fromStep).toBe(0);
          expect(exercise.impact).toBe("low");
          expect(amount).toBeLessThanOrEqual(exercise.amount[0]);
        }
      }
    }
  });

  it("builds up faster for coming back than for new", () => {
    const reps = (level: Level, showUps: number) => plan({ level, showUps }).moves[0].amount;
    expect(reps("back", 0)).toBe(reps("new", 0));
    expect(reps("back", 2)).toBeGreaterThan(reps("new", 2));
    expect(reps("new", 6)).toBeGreaterThan(reps("new", 0));
  });

  it("keeps a gentle start low impact, whatever the level", () => {
    for (let seed = 0; seed < 30; seed++) {
      const p = plan({ level: "regular", gentleStart: true, seed });
      expect(allMoves(p).every((m) => m.exercise.impact === "low")).toBe(true);
    }
  });
});

describe("today's check-in", () => {
  const usual = plan();

  it("low energy, high stress, low mood or a tough day: shorter, with the reason and a breathing offer", () => {
    const cases: [Partial<PlanInput>, string][] = [
      [{ checkIn: { energy: "low" } }, "your energy is low"],
      [{ checkIn: { stress: "high" } }, "your stress is high"],
      [{ checkIn: { mood: "low" } }, "you're feeling low"],
      [{ toughDay: true }, "tough day"],
    ];
    for (const [change, reason] of cases) {
      const p = plan(change);
      expect(p.minutes).toBeLessThan(usual.minutes);
      expect(p.why).toContain(reason);
      expect(p.offerBreathing).toBe(true);
    }
  });

  it("poor sleep: same minutes, fewer reps", () => {
    const p = plan({ checkIn: { sleep: "poor" } });
    expect(p.minutes).toBe(usual.minutes);
    expect(p.moves[0].amount).toBeLessThan(usual.moves[0].amount);
    expect(p.why).toContain("slept badly");
  });

  it("high energy: longer, but never when someone asked us to go easy", () => {
    expect(plan({ checkIn: { energy: "high" } }).minutes).toBe(12);
    expect(plan({ checkIn: { energy: "high" }, goEasy: ["knees"] }).minutes).toBe(10);
  });

  it("'I feel fine' brings the normal session back but keeps the go-easy rules", () => {
    const p = plan({ checkIn: { energy: "low" }, toughDay: true, feelFine: true, goEasy: ["knees"] });
    expect(p.minutes).toBe(10);
    expect(p.why).toContain("knees");
    expect(p.moves.some((m) => m.exercise.loads.includes("knees"))).toBe(false);
  });

  it("the short version is 2 minutes, even for someone who trains regularly", () => {
    expect(plan({ short: true, level: "regular", minutes: 20 }).minutes).toBe(2);
  });
});

describe("move library", () => {
  it("has unique ids and swaps that exist", () => {
    expect(EXERCISE_BY_ID.size).toBe(EXERCISES.length);
    for (const e of EXERCISES) {
      for (const swap of [e.easier, e.harder]) if (swap) expect(EXERCISE_BY_ID.has(swap)).toBe(true);
    }
  });
});
