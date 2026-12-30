// Two poses per move for the stick figure, which swings between them.
// Points are on a 200 x 200 canvas with the floor at 180. L and R are the two sides.
export type Pose = Record<"head" | "neck" | "hip" | "kneeL" | "footL" | "toeL" | "kneeR" | "footR" | "toeR" | "elbowL" | "handL" | "elbowR" | "handR", [number, number]>;
export type Prop = "wall" | "chair" | "dumbbells";

const front: Pose = {
  head: [100, 36], neck: [100, 58], hip: [100, 108],
  kneeL: [91, 142], footL: [89, 174], toeL: [80, 178], kneeR: [109, 142], footR: [111, 174], toeR: [120, 178],
  elbowL: [82, 82], handL: [78, 108], elbowR: [118, 82], handR: [122, 108],
};
const side: Pose = {
  head: [100, 36], neck: [98, 58], hip: [97, 108],
  kneeL: [99, 142], footL: [96, 174], toeL: [109, 178], kneeR: [101, 142], footR: [98, 174], toeR: [111, 178],
  elbowL: [96, 84], handL: [102, 108], elbowR: [100, 84], handR: [106, 108],
};
const lying: Pose = {
  head: [32, 164], neck: [52, 168], hip: [104, 170],
  kneeL: [132, 136], footL: [140, 174], toeL: [153, 177], kneeR: [136, 136], footR: [144, 174], toeR: [157, 177],
  elbowL: [70, 176], handL: [88, 177], elbowR: [70, 176], handR: [88, 177],
};
const squatLow: Partial<Pose> = {
  head: [112, 74], neck: [103, 93], hip: [74, 138], kneeL: [110, 138], kneeR: [112, 138],
  elbowL: [122, 102], handL: [146, 100], elbowR: [124, 102], handR: [148, 100],
};
const stepL: Partial<Pose> = { kneeL: [86, 128], footL: [88, 158], toeL: [80, 164], elbowR: [122, 78], handR: [116, 60] };
const stepR: Partial<Pose> = { kneeR: [114, 128], footR: [112, 158], toeR: [120, 164], elbowL: [78, 78], handL: [84, 60] };
const highL: Partial<Pose> = { kneeL: [80, 104], footL: [84, 136], toeL: [76, 142], elbowR: [124, 76], handR: [112, 56] };
const highR: Partial<Pose> = { kneeR: [120, 104], footR: [116, 136], toeR: [124, 142], elbowL: [76, 76], handL: [88, 56] };
const armsUp: Partial<Pose> = { elbowL: [80, 34], handL: [86, 10], elbowR: [120, 34], handR: [114, 10] };
const plankUp: Partial<Pose> = {
  head: [158, 126], neck: [138, 134], hip: [92, 148], kneeL: [64, 160], footL: [36, 172], toeL: [42, 179],
  kneeR: [64, 160], footR: [36, 172], toeR: [42, 179], elbowL: [138, 156], handL: [140, 178], elbowR: [138, 156], handR: [140, 178],
};
const atWall: Partial<Pose> = {
  head: [122, 44], neck: [112, 64], hip: [92, 112], kneeL: [80, 144], footL: [68, 174], toeL: [81, 178],
  kneeR: [80, 144], footR: [68, 174], toeR: [81, 178], elbowL: [138, 72], handL: [164, 76], elbowR: [138, 72], handR: [164, 76],
};
const tipToe: Partial<Pose> = { head: [100, 26], neck: [98, 48], hip: [97, 98], kneeL: [99, 132], footL: [98, 164], kneeR: [101, 132], footR: [100, 164] };
const wallHand: Partial<Pose> = { elbowR: [126, 74], handR: [164, 80] };

type Moving = { base: Pose; from?: Partial<Pose>; to: Partial<Pose>; seconds: number; prop?: Prop };

export const POSES: Record<string, Moving> = {
  "easy-walk": { base: front, from: stepL, to: stepR, seconds: 2.4 },
  march: { base: front, from: highL, to: highR, seconds: 2 },
  "high-knees": { base: front, from: highL, to: highR, seconds: 0.9 },
  "shoulder-rolls": { base: front, from: { elbowL: [84, 84], elbowR: [116, 84] }, to: { neck: [100, 54], elbowL: [72, 74], elbowR: [128, 74], handL: [76, 98], handR: [124, 98] }, seconds: 2.6 },
  "arm-raise": { base: front, to: armsUp, seconds: 3 },
  "side-step": { base: front, to: { hip: [106, 110], neck: [104, 60], head: [104, 38], kneeR: [132, 142], footR: [146, 174], toeR: [156, 178] }, seconds: 2 },
  "ankle-circles": { base: front, from: { kneeR: [122, 132], footR: [130, 158], toeR: [142, 154] }, to: { kneeR: [122, 132], footR: [130, 158], toeR: [138, 168] }, seconds: 1.6 },
  "heel-toe-rock": { base: side, from: { ...wallHand, toeL: [110, 170], toeR: [112, 170] }, to: { ...tipToe, ...wallHand }, seconds: 2.4, prop: "wall" },
  "calf-raise": { base: side, from: wallHand, to: { ...tipToe, ...wallHand }, seconds: 2.2, prop: "wall" },
  "sit-to-stand": { base: side, from: { ...squatLow, hip: [70, 142] }, to: {}, seconds: 3, prop: "chair" },
  squat: { base: side, to: squatLow, seconds: 3 },
  "small-squat": { base: side, to: { head: [108, 52], neck: [102, 73], hip: [84, 120], kneeL: [106, 142], kneeR: [108, 142], elbowL: [118, 88], handL: [140, 88], elbowR: [120, 88], handR: [142, 88] }, seconds: 2.6 },
  "jump-squat": { base: side, from: squatLow, to: { head: [100, 18], neck: [98, 40], hip: [97, 90], kneeL: [99, 124], footL: [94, 154], toeL: [104, 162], kneeR: [101, 124], footR: [96, 154], toeR: [106, 162], elbowL: [92, 66], handL: [84, 88], elbowR: [94, 66], handR: [86, 88] }, seconds: 1.6 },
  "reverse-lunge": { base: side, to: { head: [104, 58], neck: [102, 80], hip: [98, 128], kneeL: [130, 138], footL: [128, 174], toeL: [141, 178], kneeR: [84, 166], footR: [56, 166], toeR: [60, 178], elbowL: [98, 104], handL: [108, 124], elbowR: [98, 104], handR: [108, 124] }, seconds: 3 },
  "side-leg-lift": { base: front, to: { kneeR: [128, 134], footR: [152, 154], toeR: [163, 150] }, seconds: 2.4 },
  "glute-squeeze": { base: side, from: { hip: [92, 109] }, to: { hip: [106, 107] }, seconds: 2.6 },
  "glute-bridge": { base: lying, to: { hip: [96, 138], neck: [52, 170] }, seconds: 2.8 },
  "wall-push-up": { base: side, from: atWall, to: { ...atWall, head: [146, 54], neck: [134, 72], hip: [104, 116], kneeL: [86, 146], kneeR: [86, 146], elbowL: [140, 98], elbowR: [140, 98] }, seconds: 2.8, prop: "wall" },
  "push-up": { base: side, from: plankUp, to: { ...plankUp, head: [158, 154], neck: [138, 162], hip: [90, 166], kneeL: [62, 170], kneeR: [62, 170], elbowL: [116, 152], elbowR: [116, 152] }, seconds: 2.6 },
  plank: { base: side, from: { ...plankUp, neck: [136, 146], head: [156, 138], hip: [90, 156], elbowL: [138, 176], handL: [162, 177], elbowR: [138, 176], handR: [162, 177] }, to: { ...plankUp, neck: [136, 144], head: [156, 136], hip: [90, 154], elbowL: [138, 176], handL: [162, 177], elbowR: [138, 176], handR: [162, 177] }, seconds: 3 },
  "dumbbell-row": { base: side, from: { head: [142, 74], neck: [126, 88], hip: [82, 112], kneeL: [96, 144], footL: [88, 174], toeL: [101, 178], kneeR: [96, 144], footR: [88, 174], toeR: [101, 178], elbowL: [124, 112], handL: [124, 136], elbowR: [124, 112], handR: [124, 136] }, to: { head: [142, 74], neck: [126, 88], hip: [82, 112], kneeL: [96, 144], footL: [88, 174], toeL: [101, 178], kneeR: [96, 144], footR: [88, 174], toeR: [101, 178], elbowL: [98, 84], handL: [108, 108], elbowR: [98, 84], handR: [108, 108] }, seconds: 2.6, prop: "dumbbells" },
  "dumbbell-press": { base: front, from: { elbowL: [72, 82], handL: [74, 56], elbowR: [128, 82], handR: [126, 56] }, to: armsUp, seconds: 2.8, prop: "dumbbells" },
  "dead-bug": { base: lying, from: { elbowL: [56, 144], handL: [58, 120], elbowR: [56, 144], handR: [58, 120], footL: [164, 136], toeL: [170, 126], footR: [168, 136], toeR: [174, 126] }, to: { elbowL: [56, 144], handL: [58, 120], elbowR: [30, 146], handR: [8, 150], kneeL: [132, 136], footL: [164, 136], toeL: [170, 126], kneeR: [140, 160], footR: [174, 164], toeR: [184, 156] }, seconds: 3 },
  "jumping-jack": { base: front, to: { ...armsUp, handL: [70, 14], handR: [130, 14], kneeL: [78, 142], footL: [64, 174], toeL: [54, 178], kneeR: [122, 142], footR: [136, 174], toeR: [146, 178] }, seconds: 1.2 },
  "chest-opener": { base: front, from: { elbowL: [84, 78], handL: [96, 84], elbowR: [116, 78], handR: [104, 84] }, to: { elbowL: [72, 66], handL: [44, 60], elbowR: [128, 66], handR: [156, 60] }, seconds: 4 },
  "side-reach": { base: front, from: { elbowL: [84, 34], handL: [92, 10] }, to: { neck: [110, 60], head: [120, 40], elbowL: [108, 28], handL: [138, 14], elbowR: [126, 88], handR: [122, 114] }, seconds: 4 },
  "hamstring-stretch": { base: side, from: { kneeR: [114, 144], footR: [132, 174], toeR: [138, 162] }, to: { head: [138, 72], neck: [122, 84], hip: [86, 114], kneeL: [92, 146], footL: [84, 174], toeL: [97, 178], kneeR: [110, 146], footR: [132, 174], toeR: [138, 162], elbowL: [116, 110], handL: [112, 134], elbowR: [116, 110], handR: [112, 134] }, seconds: 4 },
  "neck-turns": { base: front, from: { head: [92, 37] }, to: { head: [108, 37] }, seconds: 4 },
  "slow-breathing": { base: front, from: { handL: [94, 92], handR: [106, 92] }, to: { neck: [100, 54], head: [100, 32], elbowL: [76, 80], elbowR: [124, 80], handL: [93, 90], handR: [107, 90] }, seconds: 10 },
};
