import { describe, expect, it } from "vitest";
import { countFrame, startCounter, type CounterKind, type CounterState, type Point } from "./rep-counter";

const FRAME_MS = 40;
type Pose = { squat?: number; arms?: number; kneeL?: number; kneeR?: number; size?: number; x?: number };

/** A made-up person facing the camera. Each value goes from 0 (rest) to 1 (full movement). */
function person({ squat = 0, arms = 0, kneeL = 0, kneeR = 0, size = 1, x = 0.5 }: Pose): Point[] {
  const feet = 0.92;
  const hip = feet - 0.4 * size * (1 - 0.45 * squat);
  const shoulder = hip - 0.24 * size;
  const hand = shoulder + 0.22 * size * (1 - 2 * arms);
  const knee = (lift: number) => hip + (feet - hip) * 0.5 * (1 - 0.7 * lift);
  const at = (dx: number, y: number): Point => ({ x: x + dx * size, y, visibility: 0.95 });
  const points = Array.from({ length: 33 }, () => at(0, shoulder - 0.08 * size));
  const set = (left: number, dx: number, yL: number, yR = yL) => { points[left] = at(dx, yL); points[left + 1] = at(-dx, yR); };
  set(11, 0.07, shoulder); set(15, 0.1, hand); set(23, 0.05, hip);
  set(25, 0.05, knee(kneeL), knee(kneeR)); set(27, 0.05, feet);
  return points;
}

let clock = 0;
let seed = 1;
const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647 - 0.5;

function play(state: CounterState, ms: number, pose: (part: number) => Pose | null, noise = 0, frame = FRAME_MS) {
  for (let t = 0; t < ms; t += frame) {
    clock += frame;
    const p = pose(t / ms);
    const points = p && person(p).map((q) => ({ ...q, x: q.x + random() * noise, y: q.y + random() * noise }));
    state = countFrame(state, { points, aspect: 0.75, time: clock });
  }
  return state;
}
const wave = (part: number) => (1 - Math.cos(part * 2 * Math.PI)) / 2; // 0, 1, 0
const ready = (kind: CounterKind, pose: Pose = {}, noise = 0) => play(startCounter(kind), 2400, () => pose, noise);
const poseFor = { squat: (v: number) => ({ squat: v }), arms: (v: number) => ({ arms: v }) };

describe("starting", () => {
  it("needs 2 seconds of standing still", () => {
    expect(play(startCounter("squat"), 1500, () => ({})).phase).toBe("calibrating");
    expect(ready("squat").phase).toBe("counting");
  });
  it("asks someone who is sitting or has their arms up to change first", () => {
    expect(ready("squat", { squat: 1 }).cue).toBe("Stand tall to begin");
    expect(ready("arms", { arms: 1 }).cue).toBe("Start with your arms down");
  });
  it("does not start while someone walks around", () => {
    expect(play(startCounter("squat"), 4000, (p) => ({ x: 0.3 + 0.4 * wave(p) })).phase).toBe("calibrating");
  });
});

describe.each(["squat", "arms"] as const)("%s", (kind) => {
  const rep = (s: CounterState, size = 1, ms = 2000, top = 1, noise = 0, frame = FRAME_MS) =>
    play(s, ms, (p) => ({ ...poseFor[kind](wave(p) * top), size }), noise, frame);

  it("counts each rep once, near, far, slow, fast and on a slow phone", () => {
    for (const [size, ms, frame] of [[1, 2000, 40], [0.6, 2000, 40], [1, 5000, 40], [1, 1200, 40], [1, 2000, 110]]) {
      let s = ready(kind, { size });
      for (let i = 0; i < 10; i++) s = rep(s, size, ms, 1, 0, frame);
      expect(s.count, `size ${size}, ${ms} ms, frame ${frame}`).toBe(10);
    }
  });
  it("does not count twice with shaky landmarks or a wobble at the bottom", () => {
    let s = ready(kind, {}, 0.015);
    for (let i = 0; i < 10; i++) s = rep(s, 1, 2000, 1, 0.015);
    expect(s.count).toBe(10);
    s = play(ready(kind), 4000, (p) => poseFor[kind](p < 0.2 ? p * 5 : p > 0.8 ? (1 - p) * 5 : 0.85 + 0.15 * Math.cos(p * 60)));
    expect(s.count).toBe(1);
  });
  it("standing still with noise counts nothing", () => {
    expect(play(ready(kind, {}, 0.02), 20000, () => ({}), 0.02).count).toBe(0);
  });
  it("a small try gives a kind tip and no rep", () => {
    const s = rep(ready(kind), 1, 2000, kind === "squat" ? 0.42 : 0.65);
    expect(s.count).toBe(0);
    expect(s.cue).toMatch(/^A little (lower|higher) if it feels good$/);
  });
});

describe("march", () => {
  const steps = (s: CounterState, n: number, ms: number, lift = 1, noise = 0, frame = FRAME_MS) => {
    for (let i = 0; i < n; i++) s = play(s, ms, (p) => (i % 2 ? { kneeR: wave(p) * lift } : { kneeL: wave(p) * lift }), noise, frame);
    return play(s, 200, () => ({}), noise); // the last foot settles
  };
  it("counts every step, left and right, slow and fast", () => {
    expect(steps(ready("march"), 20, 900).count).toBe(20);
    expect(steps(ready("march"), 20, 500, 1, 0.01).count).toBe(20);
  });
  it("counts every step on a slow phone, at 8 pictures a second", () => {
    expect(steps(ready("march"), 20, 800, 1, 0.01, 125).count).toBe(20);
    expect(steps(ready("march"), 20, 600, 0.8, 0.01, 125).count).toBe(20);
  });
  it("noise alone is not a step", () => {
    expect(play(ready("march", {}, 0.02), 20000, () => ({}), 0.02).count).toBe(0);
  });
  it("small foot shuffles do not count", () => {
    expect(steps(ready("march"), 20, 600, 0.25).count).toBe(0);
  });
});

describe("leaving the picture", () => {
  it("asks for the feet when only the ankles are missing", () => {
    const noFeet = person({}).map((p, i) => (i === 27 || i === 28 ? { ...p, y: 1.2 } : p));
    let s = startCounter("squat");
    for (let i = 0; i < 30; i++) s = countFrame(s, { points: noFeet, aspect: 0.75, time: (clock += FRAME_MS) });
    expect(s.cue).toBe("Step back so I can see your feet");
  });
  it("keeps the count, and measures again after a longer absence", () => {
    let s = play(ready("squat"), 2000, (p) => ({ squat: wave(p) }));
    expect(play(s, 300, () => null).phase).toBe("counting");
    s = play(s, 3000, () => null);
    expect([s.phase, s.count, s.cue]).toEqual(["searching", 1, "Step into the picture"]);
    s = play(s, 2400, () => ({ size: 0.7 }));
    s = play(s, 2000, (p) => ({ squat: wave(p), size: 0.7 }));
    expect(s.count).toBe(2);
  });
});
