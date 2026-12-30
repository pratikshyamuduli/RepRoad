"use client";
import { useState } from "react";
import { Card } from "@/components/card";
import { Choice } from "@/components/choice";
import { Sheet } from "@/components/sheet";
import { updateDevice, type Device } from "@/lib/device";
import { cycleDay } from "@/lib/today";

const setCycle = (change: Partial<Device["cycle"]>) =>
  updateDevice((device) => ({ ...device, cycle: { ...device.cycle, ...change } }));

/** Logs a start date and the tough days. It never predicts anything. */
export function CycleCard({ cycle, date }: { cycle: Device["cycle"]; date: string }) {
  const [open, setOpen] = useState(false);
  const { startDate, toughDays } = cycle;
  const day = cycleDay(startDate, date);

  return (
    <Card className="flex items-center justify-between gap-4">
      <div>
        <h2 className="font-bold">Cycle</h2>
        <p className="text-sm text-soft">{day ? `Day ${day} since your start date` : "Log when it starts"}</p>
      </div>
      <button type="button" onClick={() => setOpen(true)} className="min-h-11 text-sm font-semibold underline underline-offset-4">
        {day ? "Change" : "Log"}
      </button>

      <Sheet open={open} onClose={() => setOpen(false)} title="Your cycle">
        <p className="mb-5 text-soft">Stays on this phone. On tough days we offer a gentler session.</p>
        <label className="mb-6 block font-bold">
          First day
          <input
            type="date"
            value={startDate ?? ""}
            max={date}
            onChange={(event) => setCycle({ startDate: event.target.value || null })}
            className="field mt-2"
          />
        </label>
        <p className="mb-2 font-bold" id="tough-days">Which days are tough?</p>
        <div className="flex gap-1.5" role="group" aria-labelledby="tough-days">
          {[1, 2, 3, 4, 5, 6, 7].map((n) => (
            <Choice
              key={n}
              className="flex-1 px-0"
              aria-label={`Day ${n}`}
              selected={toughDays.includes(n)}
              onClick={() => setCycle({ toughDays: toughDays.includes(n) ? toughDays.filter((d) => d !== n) : [...toughDays, n] })}
            >
              {n}
            </Choice>
          ))}
        </div>
      </Sheet>
    </Card>
  );
}
