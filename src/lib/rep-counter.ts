// Counts reps from body landmarks. No camera code here: it takes one frame at a time and
// returns the new state, so it can be tested with made-up landmarks.
//
// How it works:
// 1. Stand still for 2 seconds. That is the person's own "rest" position.
// 2. Every frame becomes one number: 0 at rest, about 1 at the end of the movement.
//    It is divided by body size, so standing nearer or further makes no difference.
// 3. A rep starts above START and counts when the number falls below FINISH again.
//    The gap between the two stops a shaky landmark from counting twice.

export type Point = { x: number; y: number; visibility?: number };
export type Frame = {
  /** 33 MediaPipe pose landmarks, 0 to 1 across the picture. Null when nobody is seen. */
  points: Point[] | null;
  /** Picture width divided by height. */
  aspect: number;
  /** Milliseconds. */
  time: number;
};

export type CounterKind = "squat" | "arms" | "march";
export const COUNTER_FOR: Record<string, CounterKind> = {
  squat: "squat",
  "sit-to-stand": "squat",
  "arm-raise": "arms",
  march: "march",
};

export type CounterState = {
  kind: CounterKind;
  phase: "searching" | "calibrating" | "counting";
  count: number;
  /** One calm hint, or null when all is well. */
  cue: string | null;
  stillSince: number;
  rest: Body | null;
  lastSeen: number;
  lastTime: number;
  /** One side for squats and arms, two for marching (left and right). */
  sides: Side[];
};

type Side = { value: number; up: boolean; peak: number; startedAt: number };
type Body = { torso: number; leg: number; thighL: number; thighR: number; hipX: number; hipY: number };

const STAND_STILL_MS = 2000;
const LOST_AFTER_MS = 600; // shorter gaps are ignored
const START_AGAIN_AFTER_MS = 1800; // gone for longer: they may stand somewhere else now
const SEEN = 0.5;

/** START and FINISH for each movement, the shortest time a real one takes, and how much to smooth. */
const LIMITS: Record<CounterKind, { start: number; finish: number; minMs: number; smoothMs: number }> = {
  squat: { start: 0.22, finish: 0.1, minMs: 500, smoothMs: 90 }, // share of leg height lost
  arms: { start: 0.75, finish: 0.3, minMs: 500, smoothMs: 90 }, // 0 hands down, 1 hands well above the head
  march: { start: 0.26, finish: 0.15, minMs: 120, smoothMs: 45 }, // share of thigh height lost, quicker
};
const ALMOST = 0.6; // reached this share of START, then went back

const NOSE = 0;
const SHOULDERS = [11, 12];
const WRISTS = [15, 16];
const HIPS = [23, 24];
const KNEES = [25, 26];
const ANKLES = [27, 28];

const NEEDED: Record<CounterKind, { points: number[]; cue: string }> = {
  squat: { points: [...SHOULDERS, ...HIPS, ...KNEES, ...ANKLES], cue: "Step back so I can see your feet" },
  arms: { points: [...SHOULDERS, ...WRISTS, ...HIPS], cue: "Step back so I can see your hands and hips" },
  march: { points: [...SHOULDERS, ...HIPS, ...KNEES], cue: "Step back so I can see your knees" },
};

const newSide = (): Side => ({ value: 0, up: false, peak: 0, startedAt: 0 });

export function startCounter(kind: CounterKind): CounterState {
  return {
    kind,
    phase: "searching",
    count: 0,
    cue: "Step into the picture",
    stillSince: 0,
    rest: null,
    lastSeen: -Infinity,
    lastTime: 0,
    sides: kind === "march" ? [newSide(), newSide()] : [newSide()],
  };
}

export function countFrame(state: CounterState, frame: Frame): CounterState {
  const { points, time } = frame;
  const needed = NEEDED[state.kind];
  const someone = points !== null && isSeen(points[NOSE]);
  const allSeen = points !== null && needed.points.every((i) => isSeen(points[i]));

  if (!points || !allSeen) return whenLost(state, time, someone || points?.some(isSeen) ? needed.cue : "Step into the picture");

  const body = measure(points, frame.aspect);
  const seen = { ...state, lastSeen: time, lastTime: time };
  if (state.phase !== "counting" || !state.rest) return calibrate(seen, body, points, time);

  const passed = Math.max(0, time - state.lastTime);
  const values = state.kind === "march" ? marchValues(body, state.rest) : [state.kind === "squat" ? squatValue(body, state.rest) : armValue(points, body)];
  return values.reduce((next, value, i) => updateSide(next, i, value, passed, time), { ...seen, cue: keepCue(state) });
}

function whenLost(state: CounterState, time: number, cue: string): CounterState {
  const gone = time - state.lastSeen;
  if (gone < LOST_AFTER_MS) return { ...state, lastTime: time };
  if (gone < START_AGAIN_AFTER_MS && state.phase === "counting") return { ...state, lastTime: time, cue };
  // The count is kept. Only the rest position is measured again.
  return { ...startCounter(state.kind), count: state.count, lastSeen: state.lastSeen, lastTime: time, cue };
}

function calibrate(state: CounterState, body: Body, points: Point[], time: number): CounterState {
  const again = (cue: string): CounterState => ({ ...state, phase: "calibrating", rest: body, stillSince: time, cue });
  const handsUp = WRISTS.some((w, i) => points[w].y < points[SHOULDERS[i]].y);

  // Legs of a standing person are clearly longer than the torso. Sitting or bent legs are not.
  if (state.kind === "squat" && body.leg < body.torso * 1.2) return again("Stand tall to begin");
  if (state.kind === "march" && Math.min(body.thighL, body.thighR) < body.torso * 0.5) return again("Stand tall to begin");
  if (state.kind === "arms" && handsUp) return again("Start with your arms down");
  if (!state.rest) return again("Stand still for a moment");

  const { rest } = state;
  const moved = Math.hypot(body.hipX - rest.hipX, body.hipY - rest.hipY) > rest.torso * 0.12;
  const resized = Math.abs(body.torso - rest.torso) > rest.torso * 0.15;
  if (moved || resized) return again("Stand still for a moment");
  if (time - state.stillSince < STAND_STILL_MS) {
    return { ...state, phase: "calibrating", rest: blend(rest, body, 0.1), cue: "Stand still for a moment" };
  }
  return { ...state, phase: "counting", rest, cue: null };
}

function updateSide(state: CounterState, index: number, raw: number, passed: number, time: number): CounterState {
  const { start, finish, minMs, smoothMs } = LIMITS[state.kind];
  const side = state.sides[index];
  // Smoothing by time, so slow and fast phones behave the same.
  const value = side.value + (raw - side.value) * (1 - Math.exp(-passed / smoothMs));
  const peak = Math.max(side.peak, value);
  let next: Side = { ...side, value, peak };
  let { count, cue } = state;

  if (!side.up && value > start) {
    next = { ...next, up: true, startedAt: time };
    cue = null;
  } else if (side.up && value < finish) {
    if (time - side.startedAt >= minMs) count += 1;
    next = { ...newSide(), value };
  } else if (!side.up && value < finish) {
    if (state.kind !== "march" && peak > start * ALMOST) {
      cue = state.kind === "squat" ? "A little lower if it feels good" : "A little higher if it feels good";
    }
    next = { ...next, peak: value };
  }
  return { ...state, count, cue, sides: state.sides.map((s, i) => (i === index ? next : s)) };
}

/** "Step back" goes away as soon as we see everything. The gentle tips stay until the next rep. */
const keepCue = ({ cue }: CounterState) => (cue?.startsWith("A little") ? cue : null);

// ---- Measuring ----

function measure(points: Point[], aspect: number): Body {
  const shoulder = middle(points, SHOULDERS);
  const hip = middle(points, HIPS);
  return {
    torso: Math.hypot((shoulder.x - hip.x) * aspect, shoulder.y - hip.y),
    leg: middle(points, ANKLES).y - hip.y,
    thighL: points[KNEES[0]].y - points[HIPS[0]].y,
    thighR: points[KNEES[1]].y - points[HIPS[1]].y,
    hipX: hip.x * aspect,
    hipY: hip.y,
  };
}

/** Hips come closer to the feet. */
const squatValue = (body: Body, rest: Body) => 1 - body.leg / rest.leg;

/** A knee comes up towards its hip. */
const marchValues = (body: Body, rest: Body) => [1 - body.thighL / rest.thighL, 1 - body.thighR / rest.thighR];

/** The lower hand decides, so both arms have to go up. */
function armValue(points: Point[], body: Body) {
  const heights = WRISTS.map((w, i) => (points[SHOULDERS[i]].y - points[w].y) / body.torso);
  return (Math.min(...heights) + 0.8) / 1.5; // about -0.8 torsos when down, +0.7 when up
}

function middle(points: Point[], [a, b]: number[]) {
  return { x: (points[a].x + points[b].x) / 2, y: (points[a].y + points[b].y) / 2 };
}

function isSeen(point: Point | undefined) {
  if (!point) return false;
  const inside = point.x > -0.02 && point.x < 1.02 && point.y > -0.02 && point.y < 1.02;
  return inside && (point.visibility ?? 1) >= SEEN;
}

function blend(a: Body, b: Body, share: number): Body {
  const mix = (key: keyof Body) => a[key] + (b[key] - a[key]) * share;
  return { torso: mix("torso"), leg: mix("leg"), thighL: mix("thighL"), thighR: mix("thighR"), hipX: a.hipX, hipY: a.hipY };
}
