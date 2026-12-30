"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Card } from "@/components/card";
import { Choice } from "@/components/choice";
import { updateDay, type Device } from "@/lib/device";
import type { CheckIn } from "@/lib/plan";
import { hasLowMoodRun, isCheckInDone } from "@/lib/today";

const QUESTIONS = [
  { key: "mood", label: "Mood", options: [["low", "Low"], ["okay", "Okay"], ["good", "Good"]] },
  { key: "energy", label: "Energy", options: [["low", "Low"], ["okay", "Okay"], ["high", "High"]] },
  { key: "sleep", label: "Sleep", options: [["poor", "Poor"], ["okay", "Okay"], ["good", "Good"]] },
  { key: "stress", label: "Stress", options: [["low", "Low"], ["some", "Some"], ["high", "High"]] },
] as const;

type CheckInCardProps = { device: Device; checkIn: CheckIn; date: string };

/** Four taps that change today's session straight away. Not a test, and there is no score. */
export function CheckInCard({ device, checkIn, date }: CheckInCardProps) {
  const router = useRouter();
  const [editing, setEditing] = useState(!isCheckInDone(checkIn));

  function answer(key: string, value: string) {
    const next = { ...checkIn, [key]: value } as CheckIn;
    // A new answer should count, so "I feel fine" is cleared.
    updateDay(date, { checkIn: next, feelFine: false });
    if (isCheckInDone(next)) setEditing(false);

    const days = { ...device.days, [date]: { ...device.days[date], checkIn: next } };
    if (key === "mood" && value === "low" && hasLowMoodRun(days)) router.push("/support");
  }

  if (!editing) {
    const summary = QUESTIONS.map(({ key, label, options }) => {
      const word = options.find(([value]) => value === checkIn[key])?.[1];
      return `${label}: ${word?.toLowerCase()}`;
    }).join(" · ");
    return (
      <Card className="flex items-center justify-between gap-4">
        <div>
          <h2 className="font-bold">Checked in</h2>
          <p className="text-sm text-soft">{summary}</p>
        </div>
        <button type="button" onClick={() => setEditing(true)} className="min-h-11 text-sm font-semibold underline underline-offset-4">
          Change
        </button>
      </Card>
    );
  }

  return (
    <Card className="flex flex-col gap-3">
      <div>
        <h2 className="font-bold">How are you today?</h2>
        <p className="text-sm text-soft">Four taps. Your session changes to fit.</p>
      </div>
      {QUESTIONS.map(({ key, label, options }) => (
        <div key={key} role="group" aria-label={label} className="flex items-center gap-2">
          <span className="w-14 shrink-0 text-sm text-soft">{label}</span>
          {options.map(([value, word]) => (
            <Choice key={value} tone="mood" className="flex-1" selected={checkIn[key] === value} onClick={() => answer(key, value)}>
              {word}
            </Choice>
          ))}
        </div>
      ))}
    </Card>
  );
}
