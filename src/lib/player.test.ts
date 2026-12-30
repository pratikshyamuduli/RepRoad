import { describe, expect, it } from "vitest";
import { EXERCISES, EXERCISE_BY_ID } from "@/data/exercises";
import { isAllowed, makePlan, swapMove, type GoEasy } from "./plan";
import { playerReducer, startPlayer, type PlayerAction, type PlayerState } from "./player";
import { countMoves, isComeback } from "./rules";

const plan = makePlan({
  level: "new", minutes: 10, equipment: [], goEasy: [], gentleStart: false, checkIn: {},
  toughDay: false, feelFine: false, short: false, showUps: 0, seed: 0,
});
const run = (state: PlayerState, ...actions: PlayerAction[]) => actions.reduce(playerReducer, state);
const tick = (seconds: number): PlayerAction => ({ type: "tick", seconds });
/** Begins, finishes the warm-up and stands on the first main move. */
const atFirstMain = () => run(startPlayer(plan), { type: "begin" }, tick(3), tick(plan.warmUp.amount));

describe("player", () => {
  it("waits for Begin, then gives 3 seconds to get ready", () => {
    expect(run(startPlayer(plan), tick(10)).seconds).toBe(0);
    const s = run(startPlayer(plan), { type: "begin" }, tick(3), tick(5));
    expect(s.count).toBe(5);
  });

  it("a timed move ends by itself and is counted", () => {
    const s = atFirstMain();
    expect(s.index).toBe(1);
    expect(s.done[plan.warmUp.exercise.id]).toBe(plan.warmUp.amount);
  });

  it("counts taps, and Done with no taps means all of them", () => {
    const id = plan.moves[0].exercise.id;
    expect(run(atFirstMain(), { type: "rep" }, { type: "rep" }, { type: "undo" }, { type: "next" }).done[id]).toBe(1);
    expect(run(atFirstMain(), { type: "next" }).done[id]).toBe(plan.moves[0].amount);
  });

  it("skip keeps what was done and has no rest", () => {
    const s = run(atFirstMain(), { type: "rep" }, { type: "skip" });
    expect(s.done[plan.moves[0].exercise.id]).toBe(1);
    expect([s.mode, s.index]).toEqual(["move", 2]);
    expect(run(atFirstMain(), { type: "skip" }).done[plan.moves[0].exercise.id]).toBeUndefined();
  });

  it("nothing moves while paused", () => {
    const s = run(atFirstMain(), { type: "pause", paused: true });
    expect(run(s, tick(30), { type: "rep" })).toEqual(s);
  });

  it("rests between moves, then goes on", () => {
    const s = run(atFirstMain(), { type: "next" });
    expect(s.mode).toBe("rest");
    expect(run(s, tick(plan.restSeconds)).mode).toBe("move");
    expect(run(s, { type: "endRest" }).index).toBe(2);
  });

  it("a swap also changes the coming rounds, not the past ones", () => {
    const to = { exercise: EXERCISE_BY_ID.get("glute-squeeze")!, amount: 5 };
    const id = plan.moves[0].exercise.id;
    const s = run(atFirstMain(), { type: "rep" }, { type: "swap", to });
    expect(s.done[id]).toBe(1);
    expect(s.steps.some((x) => x.move.exercise.id === id)).toBe(false);
  });

  it("can be finished without a camera, by pressing Done all the way", () => {
    let s = run(startPlayer(plan), { type: "begin" });
    for (let i = 0; i < 200 && s.mode !== "end"; i++) s = run(s, { type: "next" }, { type: "endRest" });
    expect(s.mode).toBe("end");
    for (const m of plan.moves) expect(s.done[m.exercise.id]).toBe(m.exercise.unit === "reps" ? m.amount * plan.rounds : undefined);
  });
});

describe("swaps", () => {
  it("never break the go-easy rules", () => {
    const everything: GoEasy[] = ["knees", "back", "shoulders", "wrists", "breathing", "heart", "pregnancy", "recovering", "private"];
    for (const first of everything) {
      for (const second of everything) {
        const person = { goEasy: [first, second], equipment: [] };
        for (const exercise of EXERCISES) {
          for (const way of ["easier", "harder"] as const) {
            const to = swapMove({ exercise, amount: exercise.amount[0] }, way, person, { step: 0, lowImpact: true });
            if (to) expect(isAllowed(to.exercise, person.goEasy, []) && to.exercise.impact === "low").toBe(true);
          }
        }
      }
    }
  });

  it("squat without a chair has an easier version", () => {
    const squat = { exercise: EXERCISE_BY_ID.get("squat")!, amount: 8 };
    expect(swapMove(squat, "easier", { goEasy: [], equipment: [] }, { step: 0, lowImpact: true })?.exercise.id).toBe("small-squat");
  });
});

describe("moves", () => {
  const DAY = 24 * 60 * 60 * 1000;
  it("1 per rep, 1 per 5 seconds, and 20 for showing up", () => {
    const done = [{ count: 10, unit: "reps" }, { count: 34, unit: "seconds" }] as const;
    expect(countMoves([...done], 120, false)).toEqual({ effort: 16, total: 36 });
    expect(countMoves([...done], 120, true).total).toBe(72);
  });

  it("caps counts nobody could do in that time", () => {
    expect(countMoves([{ count: 1000, unit: "reps" }], 60, false).effort).toBe(60);
  });

  it("the comeback bonus starts at 3 days and not on the first session", () => {
    expect(isComeback(null, 0)).toBe(false);
    expect(isComeback(0, 3 * DAY - 1)).toBe(false);
    expect(isComeback(0, 3 * DAY)).toBe(true);
  });
});
