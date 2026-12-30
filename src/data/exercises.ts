// The move library. Plans and the Coach may only use moves from this list.

/** Body areas a move can load. */
export type Area = "knees" | "back" | "shoulders" | "wrists";
export type Equipment = "chair" | "dumbbells";

export type Exercise = {
  id: string;
  name: string;
  howTo: string;
  phase: "warm-up" | "main" | "cool-down";
  /** A plan picks from different groups first, so it works the whole body. */
  group: "legs" | "calves" | "hips" | "upper" | "core" | "cardio" | "mobility" | "breathing";
  muscles: string;
  impact: "low" | "high";
  needs: Equipment | null;
  /** Never given to someone who asked to go easy on one of these. When unsure, list it. */
  loads: Area[];
  /** Breathing, gentle mobility or easy walking. Safe to offer with heart, breathing, pregnancy or recovery. */
  gentle: boolean;
  /** Lowest strength step that gets this move: 0 light, 1 medium, 2 strong. */
  fromStep: 0 | 1 | 2;
  unit: "reps" | "seconds";
  /** Amount for step 0, 1 and 2. */
  amount: [number, number, number];
  easier: string | null;
  harder: string | null;
  /** The camera can count it. */
  camera: boolean;
};

const base = { impact: "low", needs: null, gentle: false, fromStep: 0, easier: null, harder: null, camera: false } as const;
const warmUp = { ...base, phase: "warm-up", unit: "seconds", amount: [40, 40, 40] } as const;
const main = { ...base, phase: "main", unit: "reps" } as const;
const coolDown = { ...base, phase: "cool-down", unit: "seconds", amount: [40, 40, 40] } as const;

/** Fresh arrays, because the shared parts above are read-only. */
type Shared = "impact" | "needs" | "gentle" | "fromStep" | "easier" | "harder" | "camera";
const move = (e: Omit<Exercise, Shared | "amount"> & Partial<Pick<Exercise, Shared>> & { amount: readonly number[] }) =>
  ({ ...base, ...e, amount: [...e.amount] }) as Exercise;

export const EXERCISES: Exercise[] = [
  // ---- Warm-up ----
  move({ ...warmUp, id: "easy-walk", name: "Easy walk on the spot", howTo: "Walk slowly on the spot and let your arms swing.", group: "mobility", muscles: "Whole body", loads: [], gentle: true, harder: "march" }),
  move({ ...warmUp, id: "march", name: "March on the spot", howTo: "Lift one knee, then the other, to a height that feels fine.", group: "cardio", muscles: "Legs and hips", loads: ["knees"], easier: "easy-walk", harder: "high-knees", camera: true }),
  move({ ...warmUp, id: "shoulder-rolls", name: "Shoulder rolls", howTo: "Roll your shoulders back in slow, big circles.", group: "mobility", muscles: "Shoulders", loads: ["shoulders"], gentle: true }),
  move({ ...warmUp, id: "arm-raise", name: "Standing arm raise", howTo: "Raise both arms overhead, then lower them slowly.", group: "mobility", muscles: "Shoulders and upper back", loads: ["shoulders"], easier: "shoulder-rolls", camera: true }),
  move({ ...warmUp, id: "side-step", name: "Side steps", howTo: "Step to one side, bring your feet together, then go back.", group: "cardio", muscles: "Legs and hips", loads: ["knees"], easier: "easy-walk", harder: "jumping-jack" }),
  move({ ...warmUp, id: "ankle-circles", name: "Ankle circles", howTo: "Sit, or hold a wall. Draw slow circles with one foot, then the other.", group: "mobility", muscles: "Ankles", loads: [], gentle: true }),
  move({ ...warmUp, id: "heel-toe-rock", name: "Heel to toe rock", howTo: "Hold a wall. Rock slowly from your heels to your toes.", group: "mobility", muscles: "Feet and calves", loads: [], gentle: true, harder: "calf-raise" }),

  // ---- Main moves ----
  move({ ...main, id: "sit-to-stand", name: "Sit to stand", howTo: "Sit on a steady chair, stand up tall, then sit down slowly.", group: "legs", muscles: "Thighs and glutes", needs: "chair", loads: ["knees"], amount: [8, 10, 14], easier: "small-squat", harder: "squat", camera: true }),
  move({ ...main, id: "small-squat", name: "Small squat", howTo: "Sit back just a little, then stand tall.", group: "legs", muscles: "Thighs and glutes", loads: ["knees", "back"], amount: [8, 10, 14], harder: "squat" }),
  move({ ...main, id: "squat", name: "Squat", howTo: "Sit back as if there is a chair, then stand tall.", group: "legs", muscles: "Thighs and glutes", loads: ["knees", "back"], amount: [8, 12, 16], easier: "sit-to-stand", harder: "jump-squat", camera: true }),
  move({ ...main, id: "reverse-lunge", name: "Reverse lunge", howTo: "Step one foot back, bend both knees, then return. Swap sides each time.", group: "legs", muscles: "Thighs and glutes", loads: ["knees", "back"], fromStep: 1, amount: [6, 10, 14], easier: "squat" }),
  move({ ...main, id: "jump-squat", name: "Jump squat", howTo: "Squat, jump lightly and land softly on bent knees.", group: "legs", muscles: "Thighs and glutes", impact: "high", loads: ["knees", "back"], fromStep: 2, amount: [6, 8, 10], easier: "squat" }),
  move({ ...main, id: "calf-raise", name: "Calf raise", howTo: "Rest a hand on a wall. Rise onto your toes, then lower slowly.", group: "calves", muscles: "Calves", loads: [], amount: [10, 14, 18], easier: "heel-toe-rock" }),
  move({ ...main, id: "side-leg-lift", name: "Side leg lift", howTo: "Rest a hand on a wall. Lift one leg to the side. Swap legs halfway.", group: "hips", muscles: "Hips and glutes", loads: [], amount: [10, 14, 18], easier: "glute-squeeze" }),
  move({ ...main, id: "glute-squeeze", name: "Glute squeeze", howTo: "Stand tall, squeeze your glutes for a moment, then relax.", group: "hips", muscles: "Glutes", loads: [], amount: [8, 12, 14], harder: "side-leg-lift" }),
  move({ ...main, id: "glute-bridge", name: "Glute bridge", howTo: "Lie on your back with bent knees. Lift your hips, then lower slowly.", group: "hips", muscles: "Glutes and back of legs", loads: ["back", "knees"], amount: [8, 12, 16], easier: "glute-squeeze" }),
  move({ ...main, id: "wall-push-up", name: "Wall push-up", howTo: "Hands on a wall. Bend your elbows, then push away.", group: "upper", muscles: "Chest and arms", loads: ["shoulders", "wrists"], amount: [8, 12, 16], harder: "push-up" }),
  move({ ...main, id: "push-up", name: "Push-up", howTo: "Keep your body in one line. Lower your chest, then push up.", group: "upper", muscles: "Chest, arms and core", loads: ["shoulders", "wrists", "back"], fromStep: 2, amount: [4, 6, 10], easier: "wall-push-up" }),
  move({ ...main, id: "dumbbell-row", name: "Dumbbell row", howTo: "Lean forward a little with a long back. Pull the weights to your ribs.", group: "upper", muscles: "Upper back and arms", needs: "dumbbells", loads: ["back", "shoulders", "wrists"], amount: [8, 10, 12] }),
  move({ ...main, id: "dumbbell-press", name: "Dumbbell press", howTo: "Push the weights from your shoulders to overhead, then lower slowly.", group: "upper", muscles: "Shoulders and arms", needs: "dumbbells", loads: ["shoulders", "wrists", "back"], amount: [6, 10, 12] }),
  move({ ...main, id: "dead-bug", name: "Dead bug", howTo: "Lie on your back. Lower one arm and the opposite leg, then swap.", group: "core", muscles: "Core", loads: ["back", "shoulders"], amount: [6, 10, 14], harder: "plank" }),
  move({ ...main, id: "plank", name: "Forearm plank", howTo: "Rest on your forearms and toes. Hold one long line and keep breathing.", group: "core", muscles: "Core", loads: ["back", "shoulders", "wrists"], fromStep: 1, unit: "seconds", amount: [15, 20, 35], easier: "dead-bug" }),
  move({ ...main, id: "jumping-jack", name: "Jumping jacks", howTo: "Jump your feet wide as your arms go up, then back together.", group: "cardio", muscles: "Whole body", impact: "high", loads: ["knees", "back", "shoulders"], fromStep: 1, unit: "seconds", amount: [15, 25, 40], easier: "side-step" }),
  move({ ...main, id: "high-knees", name: "High knees", howTo: "Run on the spot and bring your knees up. Land softly.", group: "cardio", muscles: "Legs and core", impact: "high", loads: ["knees", "back"], fromStep: 1, unit: "seconds", amount: [15, 20, 35], easier: "march" }),

  // ---- Cool-down ----
  move({ ...coolDown, id: "chest-opener", name: "Chest opener", howTo: "Open your arms wide, lift your chest and breathe slowly.", group: "mobility", muscles: "Chest and shoulders", loads: ["shoulders"], gentle: true }),
  move({ ...coolDown, id: "side-reach", name: "Gentle side reach", howTo: "Reach one arm up and over a little, then swap sides.", group: "mobility", muscles: "Sides of the body", loads: ["shoulders", "back"], gentle: true }),
  move({ ...coolDown, id: "hamstring-stretch", name: "Back of leg stretch", howTo: "One heel forward, toes up. Lean in until you feel a mild stretch. Swap halfway.", group: "mobility", muscles: "Back of legs", loads: ["back", "knees"] }),
  move({ ...coolDown, id: "neck-turns", name: "Slow head turns", howTo: "Look slowly over one shoulder, then the other. Stay in a comfy range.", group: "mobility", muscles: "Neck", loads: [], gentle: true }),
  move({ ...coolDown, id: "slow-breathing", name: "Slow breathing", howTo: "Breathe in for 4 counts and out for 6. No holding.", group: "breathing", muscles: "Breath", loads: [], gentle: true }),
];

export const EXERCISE_BY_ID = new Map(EXERCISES.map((e) => [e.id, e]));
