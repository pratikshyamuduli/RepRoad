"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/button";
import { Card } from "@/components/card";
import { updateDay, type Day } from "@/lib/device";
import { DOCTOR_LINE, type Plan } from "@/lib/plan";
import { BreathingSheet } from "./breathing-sheet";
import { NotTodaySheet } from "./not-today-sheet";

type SessionCardProps = { plan: Plan; day: Day; date: string; usualMinutes: number };

/** The one big card on Today: what the session is, why, and the two main buttons. */
export function SessionCard({ plan, day, date, usualMinutes }: SessionCardProps) {
  const router = useRouter();
  const [open, setOpen] = useState<"not-today" | "breathing" | null>(null);

  if (day.choice === "rest") {
    return (
      <Card className="flex flex-col gap-3 p-6">
        <h2 className="text-2xl leading-tight font-extrabold">Rest day</h2>
        <p className="text-soft">
          Rest is part of it. Nothing is lost, and the road will be here when you are.
        </p>
        <Button variant="secondary" className="mt-3" onClick={() => updateDay(date, { choice: "normal" })}>
          I changed my mind
        </Button>
      </Card>
    );
  }

  if (day.sessionsDone > 0) {
    return (
      <Card className="flex flex-col gap-3 p-6">
        <h2 className="text-2xl leading-tight font-extrabold">You showed up today</h2>
        <p className="text-soft">That counts. Rest now, or go again if you feel like it.</p>
        <Button variant="secondary" className="mt-3" onClick={() => router.push("/session")}>
          Go again
        </Button>
      </Card>
    );
  }

  const names = plan.moves.map((m) => m.exercise.name).join(", ");
  const backLabel = plan.change === "longer" ? `Keep it to ${usualMinutes} minutes` : "I feel fine, normal session";

  return (
    <Card className="flex flex-col gap-3 p-6">
      <h2 className="text-3xl leading-tight font-extrabold">{plan.minutes} minutes is enough</h2>
      <p>{plan.why}</p>
      <p className="text-sm text-soft">{names}</p>
      {plan.seeDoctor && <p className="text-sm font-semibold">{DOCTOR_LINE}</p>}

      <div className="mt-3 flex flex-col gap-3">
        <Button onClick={() => router.push("/session")}>Start</Button>
        <Button variant="secondary" onClick={() => setOpen("not-today")}>
          Not today
        </Button>
      </div>

      <div className="flex flex-col items-center">
        {plan.offerBreathing && <TextButton onClick={() => setOpen("breathing")}>Breathe for a minute first</TextButton>}
        {plan.change !== "none" && (
          <TextButton onClick={() => updateDay(date, { feelFine: true })}>{backLabel}</TextButton>
        )}
        {day.choice === "short" && (
          <TextButton onClick={() => updateDay(date, { choice: "normal" })}>Back to my full session</TextButton>
        )}
      </div>

      <NotTodaySheet open={open === "not-today"} onClose={() => setOpen(null)} date={date} />
      <BreathingSheet open={open === "breathing"} onClose={() => setOpen(null)} />
    </Card>
  );
}

function TextButton({ onClick, children }: { onClick: () => void; children: string }) {
  return (
    <button type="button" onClick={onClick} className="min-h-11 px-3 text-sm font-semibold text-soft underline underline-offset-4">
      {children}
    </button>
  );
}
