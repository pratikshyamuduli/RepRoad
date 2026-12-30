// Onboarding progress, drawn as a road with a dot that moves along it.
const STEPS_ON_ROAD = [[14, 26], [74, 14], [134, 26], [194, 14], [254, 26], [314, 14]];
const ROAD = "M14 26C34 26 54 14 74 14S114 26 134 26 174 14 194 14 234 26 254 26 294 14 314 14";

export function RoadProgress({ step }: { step: number }) {
  const [x, y] = STEPS_ON_ROAD[step];
  const progress = step / (STEPS_ON_ROAD.length - 1);
  return (
    <svg
      viewBox="0 0 328 40"
      className="w-full"
      fill="none"
      strokeWidth="6"
      strokeLinecap="round"
      role="img"
      aria-label={`Step ${step + 1} of ${STEPS_ON_ROAD.length}`}
    >
      <path d={ROAD} stroke="var(--line)" />
      <path
        d={ROAD}
        pathLength={1}
        stroke="var(--accent)"
        strokeDasharray={`${progress} 1`}
        opacity={step === 0 ? 0 : 1}
        className="transition-[stroke-dasharray] duration-300"
      />
      <circle r="9" fill="var(--accent)" className="transition-transform duration-300" style={{ transform: `translate(${x}px, ${y}px)` }} />
    </svg>
  );
}
