"use client";
// The shared road. When the total grows, the marker travels from the old place to the new one.
import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef } from "react";
import { FIRST_ROAD } from "@/data/road";

// Four mirrored curves of the same length, so each stop sits exactly one quarter further.
const ROAD = "M31 62C51 8 73 8 93 62S135 116 155 62 197 8 217 62 259 116 279 62";
const STOP_X = [31, 93, 155, 217, 279];

export function CrewRoad({ moves }: { moves: number }) {
  const share = Math.min(1, moves / FIRST_ROAD.lengthMoves);
  const travelled = useRef<SVGPathElement>(null);
  const marker = useRef<SVGGElement>(null);
  const shown = useRef(0);
  const still = useReducedMotion();

  useEffect(() => {
    function place(at: number) {
      const path = travelled.current;
      if (!path) return;
      const { x, y } = path.getPointAtLength(path.getTotalLength() * at);
      path.style.strokeDashoffset = String(1 - at);
      marker.current?.setAttribute("transform", `translate(${x} ${y})`);
      shown.current = at;
    }
    const run = animate(shown.current, share, { duration: still ? 0 : 1.4, ease: "easeInOut", onUpdate: place, onComplete: () => place(share) });
    return () => run.stop();
  }, [share, still]);

  return (
    <div>
      <svg viewBox="0 0 310 124" className="w-full" fill="none" role="img" aria-label={`${moves} of ${FIRST_ROAD.lengthMoves} moves along the road`}>
        <path d={ROAD} stroke="var(--line)" strokeWidth="13" strokeLinecap="round" />
        <path ref={travelled} d={ROAD} pathLength={1} stroke="var(--crew)" strokeWidth="13" strokeLinecap="round" strokeDasharray="1 2" strokeDashoffset="1" />
        {FIRST_ROAD.stops.map((stop, i) => (
          <circle key={stop.name} cx={STOP_X[i]} cy="62" r="7" fill={moves >= stop.atMoves ? "var(--crew)" : "var(--card-to)"} stroke="var(--text)" strokeWidth="2.5" />
        ))}
        <g ref={marker} transform="translate(31 62)">
          <circle r="13" fill="var(--accent-soft)" />
          <circle r="8" fill="var(--accent)" stroke="var(--card-to)" strokeWidth="3" />
        </g>
      </svg>
      <ol className="grid grid-cols-5 text-center text-[11px] text-soft">
        {FIRST_ROAD.stops.map((stop) => (
          <li key={stop.name} className={moves >= stop.atMoves ? "font-bold text-text" : ""}>{stop.name}</li>
        ))}
      </ol>
    </div>
  );
}
