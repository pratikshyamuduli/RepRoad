import { Button } from "@/components/button";
import type { PlannedMove } from "@/lib/plan";
import { Figure } from "./figure";

export function RestScreen({ next, left, onReady }: { next: PlannedMove; left: number; onReady: () => void }) {
  const unit = next.exercise.unit === "reps" ? "reps" : "seconds";
  return (
    <div className="screen-in flex min-h-0 flex-1 flex-col text-center">
      <div className="pt-6" role="timer">
        <p className="font-semibold text-soft">Rest</p>
        <p className="text-7xl leading-tight font-extrabold tabular-nums">{Math.ceil(left)}</p>
      </div>
      <div className="min-h-0 flex-1 py-4">
        <Figure exerciseId={next.exercise.id} name={next.exercise.name} />
      </div>
      <p className="text-soft">Up next</p>
      <p className="pb-6 text-xl font-extrabold">
        {next.exercise.name}, {next.amount} {unit}
      </p>
      <Button onClick={onReady}>I&apos;m ready</Button>
    </div>
  );
}
