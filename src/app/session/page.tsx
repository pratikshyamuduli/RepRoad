"use client";
// Preview of today's moves. The session player will take this screen's place.
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { BackLink } from "@/components/back-link";
import { Card } from "@/components/card";
import { Screen } from "@/components/screen";
import { useDevice } from "@/lib/device";
import { DOCTOR_LINE, STOP_LINE, type PlannedMove } from "@/lib/plan";
import { useToday } from "@/lib/use-today";

export default function SessionPage() {
  const router = useRouter();
  const loaded = useDevice() !== null;
  const today = useToday();
  const firstVisit = loaded && !today;

  useEffect(() => {
    if (firstVisit) router.replace("/start");
  }, [firstVisit, router]);

  if (!today) return null;
  const { plan } = today;
  const rounds = plan.rounds === 1 ? "Once through" : `${plan.rounds} rounds`;

  return (
    <Screen title={`Your ${plan.minutes} minutes`} top={<BackLink />}>
      <p className="-mt-3 text-soft">Here are today&apos;s moves. Go at your own pace.</p>
      <Section title="Warm up" moves={[plan.warmUp]} />
      <Section title="Main moves" note={`${rounds}, about ${plan.restSeconds} seconds of rest between moves`} moves={plan.moves} />
      <Section title="Cool down" moves={[plan.coolDown]} />
      <p className="text-sm text-soft">
        {STOP_LINE} {plan.seeDoctor && DOCTOR_LINE}
      </p>
    </Screen>
  );
}

function Section({ title, note, moves }: { title: string; note?: string; moves: PlannedMove[] }) {
  return (
    <Card className="flex flex-col gap-4">
      <div>
        <h2 className="font-extrabold">{title}</h2>
        {note && <p className="text-sm text-soft">{note}</p>}
      </div>
      <ul className="flex flex-col gap-4">
        {moves.map(({ exercise, amount }) => (
          <li key={exercise.id} className="flex items-start justify-between gap-4">
            <div>
              <h3 className="font-bold">{exercise.name}</h3>
              <p className="text-sm text-soft">{exercise.howTo}</p>
            </div>
            <p className="shrink-0 font-extrabold text-workout">
              {amount} {exercise.unit === "reps" ? "reps" : "sec"}
            </p>
          </li>
        ))}
      </ul>
    </Card>
  );
}
