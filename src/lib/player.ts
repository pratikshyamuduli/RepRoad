// The session player as plain state: which move, what count, resting or not. No timers,
// camera or screen code here, so every rule can be tested.
import type { Plan, PlannedMove } from "./plan";
import { GET_READY_SECONDS } from "./rules";

export type Step = { move: PlannedMove; part: string; restAfter: number };

export type PlayerState = {
  steps: Step[];
  index: number;
  /** ready: waiting for "Begin". end: the whole session is over. */
  mode: "ready" | "move" | "rest" | "end";
  /** Reps, or seconds held. Timed moves start below zero: that is the "get ready" time. */
  count: number;
  restLeft: number;
  paused: boolean;
  /** Time spent on the session, without pauses. */
  seconds: number;
  /** Total per exercise id. */
  done: Record<string, number>;
};

export type PlayerAction =
  | { type: "begin" }
  | { type: "tick"; seconds: number }
  | { type: "rep" }
  | { type: "undo" }
  | { type: "next" } // finished this move
  | { type: "skip" } // no penalty: what was done still counts
  | { type: "endRest" }
  | { type: "swap"; to: PlannedMove }
  | { type: "pause"; paused: boolean }
  | { type: "finish" }; // stop here and keep what was done

export function startPlayer(plan: Plan): PlayerState {
  const main = Array.from({ length: plan.rounds }, (_, round) =>
    plan.moves.map((move) => ({
      move,
      part: plan.rounds > 1 ? `Round ${round + 1} of ${plan.rounds}` : "Main moves",
      restAfter: plan.restSeconds,
    })),
  ).flat();
  const steps = [
    { move: plan.warmUp, part: "Warm up", restAfter: 0 },
    ...main,
    { move: plan.coolDown, part: "Cool down", restAfter: 0 },
  ];
  return { steps, index: 0, mode: "ready", count: firstCount(steps[0]), restLeft: 0, paused: false, seconds: 0, done: {} };
}

export function playerReducer(state: PlayerState, action: PlayerAction): PlayerState {
  const step = state.steps[state.index];
  const { exercise, amount } = step.move;
  const timed = exercise.unit === "seconds";

  switch (action.type) {
    case "begin":
      return state.mode === "ready" ? { ...state, mode: "move" } : state;

    case "tick": {
      if (state.paused || state.mode === "ready" || state.mode === "end") return state;
      const next = { ...state, seconds: state.seconds + action.seconds };
      if (state.mode === "rest") {
        const restLeft = state.restLeft - action.seconds;
        return restLeft > 0 ? { ...next, restLeft } : toNextMove(next);
      }
      if (!timed) return next;
      const count = Math.min(amount, state.count + action.seconds);
      return count >= amount ? leaveMove({ ...next, count }, step.restAfter) : { ...next, count };
    }

    case "rep":
      return state.mode === "move" && !state.paused && !timed ? { ...state, count: state.count + 1 } : state;

    case "undo":
      return state.mode === "move" && !timed ? { ...state, count: Math.max(0, state.count - 1) } : state;

    case "next":
      if (state.mode !== "move") return state;
      // Not everyone taps each rep. "Done" with no taps means they did them all.
      return leaveMove(!timed && state.count === 0 ? { ...state, count: amount } : state, step.restAfter);

    case "skip":
      return state.mode === "move" || state.mode === "ready" ? leaveMove(state, 0) : state;

    case "endRest":
      return state.mode === "rest" ? toNextMove(state) : state;

    case "swap": {
      if (state.mode !== "move" && state.mode !== "ready") return state;
      // Keep what was done so far, and use the new move in the coming rounds too.
      const kept = addDone(state);
      const steps = state.steps.map((s, i) =>
        i >= state.index && s.move.exercise.id === exercise.id ? { ...s, move: action.to } : s,
      );
      return { ...state, done: kept, steps, count: firstCount(steps[state.index]) };
    }

    case "pause":
      return { ...state, paused: action.paused };

    case "finish":
      return { ...state, done: state.mode === "move" ? addDone(state) : state.done, mode: "end", paused: false };
  }
}

function firstCount(step: Step) {
  return step.move.exercise.unit === "seconds" ? -GET_READY_SECONDS : 0;
}

function addDone({ steps, index, count, done }: PlayerState) {
  const { id } = steps[index].move.exercise;
  const whole = Math.floor(count);
  return whole > 0 ? { ...done, [id]: (done[id] ?? 0) + whole } : done;
}

function leaveMove(state: PlayerState, rest: number): PlayerState {
  const left = { ...state, done: addDone(state) };
  if (state.index === state.steps.length - 1) return { ...left, mode: "end" };
  if (rest > 0) return { ...left, mode: "rest", restLeft: rest };
  return toNextMove(left);
}

function toNextMove(state: PlayerState): PlayerState {
  const index = state.index + 1;
  return { ...state, index, mode: "move", count: firstCount(state.steps[index]), restLeft: 0 };
}
