"use client";
import { Minus, Plus, SlidersHorizontal } from "lucide-react";
import { useState } from "react";
import { Card } from "@/components/card";
import { Pill } from "@/components/pill";
import { Sheet } from "@/components/sheet";
import { useToast } from "@/components/toast";
import { updateDay, updateDevice, type Device } from "@/lib/device";
import { askToNotify } from "@/lib/notify";

type WaterCardProps = { water: Device["water"]; glasses: number; date: string };

const setWater = (change: Partial<Device["water"]>) =>
  updateDevice((device) => ({ ...device, water: { ...device.water, ...change } }));

export function WaterCard({ water, glasses, date }: WaterCardProps) {
  const [open, setOpen] = useState(false);
  const toast = useToast();
  const { goal, remind } = water;
  const reached = glasses >= goal;

  function addGlass() {
    updateDay(date, { glasses: glasses + 1 });
    setWater({ lastGlassAt: Date.now() });
    if (glasses + 1 === goal) toast("That's your water goal for today");
  }

  async function toggleReminder() {
    setWater({ remind: !remind });
    if (remind) return;
    const allowed = await askToNotify();
    toast(allowed ? "We'll remind you while the app is open" : "We'll remind you inside the app while it's open");
  }

  return (
    <Card className="flex items-center gap-4">
      <div className="relative h-18 w-13 shrink-0 overflow-hidden rounded-t-md rounded-b-2xl border-2 border-water" aria-hidden>
        <div
          className="absolute inset-0 origin-bottom bg-water/70 transition-transform duration-500"
          style={{ transform: `scaleY(${Math.min(1, glasses / goal)})` }}
        />
      </div>
      <div className="min-w-0 flex-1">
        <h2 className="font-bold">Water</h2>
        <p className="text-sm text-soft" aria-live="polite">
          {glasses} of {goal} glasses
        </p>
        <button type="button" onClick={() => setOpen(true)} className="-mb-2 flex min-h-11 items-center gap-1.5 text-sm font-semibold text-soft">
          <SlidersHorizontal size={14} /> Goal
        </button>
      </div>
      <IconButton label="Remove a glass" disabled={glasses === 0} onClick={() => updateDay(date, { glasses: glasses - 1 })}>
        <Minus size={18} />
      </IconButton>
      <button
        type="button"
        onClick={addGlass}
        aria-label={reached ? "Add another glass" : "Add a glass"}
        className="grid size-13 place-items-center rounded-full bg-water/20 text-water transition-transform active:scale-90"
      >
        <Plus size={24} />
      </button>

      <Sheet open={open} onClose={() => setOpen(false)} title="Daily water goal">
        <p className="mb-5 text-soft">8 glasses is a simple starting point, not medical advice. Pick what suits you.</p>
        <div className="mb-7 flex items-center justify-center gap-6">
          <IconButton label="One less" disabled={goal <= 1} onClick={() => setWater({ goal: goal - 1 })}>
            <Minus size={18} />
          </IconButton>
          <p className="w-20 text-center text-4xl font-extrabold" aria-live="polite">{goal}</p>
          <IconButton label="One more" disabled={goal >= 20} onClick={() => setWater({ goal: goal + 1 })}>
            <Plus size={18} />
          </IconButton>
        </div>
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm text-soft">
            <strong className="block text-base text-text">Gentle reminder</strong>
            Only works while the app is open.
          </p>
          <Pill selected={remind} onClick={toggleReminder}>
            {remind ? "On" : "Off"}
          </Pill>
        </div>
      </Sheet>
    </Card>
  );
}

type IconButtonProps = { label: string; disabled: boolean; onClick: () => void; children: React.ReactNode };

function IconButton({ label, disabled, onClick, children }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      disabled={disabled}
      onClick={onClick}
      className="grid size-11 place-items-center rounded-full bg-quiet text-text disabled:opacity-40"
    >
      {children}
    </button>
  );
}
