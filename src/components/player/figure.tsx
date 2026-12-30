"use client";
// A stick figure that shows the move by swinging between two poses from poses.ts.
import { useReducedMotion } from "motion/react";
import { POSES, type Pose, type Prop } from "@/data/poses";

type FigureProps = { exerciseId: string; name: string; still?: boolean };

export function Figure({ exerciseId, name, still = false }: FigureProps) {
  const reduced = useReducedMotion();
  const { base, from, to, seconds, prop } = POSES[exerciseId];
  const a = { ...base, ...from };
  const b = { ...base, ...to };
  const swing = (attributeName: string, value: (pose: Pose) => string | number) =>
    !still && !reduced && (
      <animate
        attributeName={attributeName}
        values={`${value(a)};${value(b)};${value(a)}`}
        dur={`${seconds}s`}
        repeatCount="indefinite"
        calcMode="spline"
        keyTimes="0;0.5;1"
        keySplines="0.4 0 0.6 1;0.4 0 0.6 1"
      />
    );
  // Without movement, the second pose explains the move better.
  const shown = still || reduced ? b : a;

  return (
    <svg viewBox="0 0 200 190" className="mx-auto h-full max-h-72 w-full" fill="none" strokeLinecap="round" strokeLinejoin="round" role="img" aria-label={name}>
      <path d="M20 183H180" stroke="var(--line)" strokeWidth="5" />
      <Scenery prop={prop} />
      <path d={bones(shown)} stroke="currentColor" strokeWidth="9">
        {swing("d", bones)}
      </path>
      <circle cx={shown.head[0]} cy={shown.head[1]} r="13" fill="var(--workout)">
        {swing("cx", (p) => p.head[0])}
        {swing("cy", (p) => p.head[1])}
      </circle>
      {prop === "dumbbells" && (
        <path d={weights(shown)} stroke="var(--workout)" strokeWidth="9">
          {swing("d", weights)}
        </path>
      )}
    </svg>
  );
}

const line = (...points: [number, number][]) => `M${points.map((p) => p.join(" ")).join("L")}`;

const bones = (p: Pose) =>
  line(p.neck, p.hip) +
  line(p.neck, p.elbowL, p.handL) +
  line(p.neck, p.elbowR, p.handR) +
  line(p.hip, p.kneeL, p.footL, p.toeL) +
  line(p.hip, p.kneeR, p.footR, p.toeR);

const weights = (p: Pose) =>
  [p.handL, p.handR].map(([x, y]) => line([x - 9, y], [x + 9, y])).join("");

function Scenery({ prop }: { prop?: Prop }) {
  if (prop === "wall") return <path d="M174 20V180" stroke="var(--line)" strokeWidth="8" />;
  if (prop === "chair") return <path d="M44 96V180M44 152H84V180" stroke="var(--text-soft)" strokeWidth="6" opacity="0.5" />;
  return null;
}
