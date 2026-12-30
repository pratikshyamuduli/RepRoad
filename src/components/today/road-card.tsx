import Link from "next/link";
import { AppIcon } from "@/components/app-icon";
import { Card } from "@/components/card";
import { FIRST_ROAD } from "@/data/road";

/** The first road and its stops, with a way into Crew. */
export function RoadCard() {
  return (
    <Card className="flex flex-col gap-4">
      <div className="flex items-center gap-3">
        <AppIcon name="journey" size={28} />
        <div>
          <h2 className="font-bold">{FIRST_ROAD.name}</h2>
          <p className="text-sm text-soft">
            The first crew road: {FIRST_ROAD.lengthMoves.toLocaleString("en-IN")} moves, shared by everyone in it
          </p>
        </div>
      </div>
      <div>
        <svg viewBox="0 0 310 44" className="w-full" fill="none" aria-hidden>
          <path d="M20 30C45 6 63 6 87.5 22S130 38 155 22 198 6 222.5 22 265 38 290 14" stroke="var(--line)" strokeWidth="8" strokeLinecap="round" />
          {[[20, 30], [87.5, 22], [155, 22], [222.5, 22], [290, 14]].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="6" fill="var(--crew)" />
          ))}
        </svg>
        <ol className="flex justify-between text-[11px] text-soft">
          {FIRST_ROAD.stops.map((stop) => (
            <li key={stop.name}>{stop.name}</li>
          ))}
        </ol>
      </div>
      <Link href="/crew" className="grid min-h-13 place-items-center rounded-[14px] border border-line bg-quiet font-bold">
        Open the crew road
      </Link>
    </Card>
  );
}
