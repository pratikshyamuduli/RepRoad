"use client";
import { useEffect, useState } from "react";
import { Sheet } from "@/components/sheet";

const TOTAL_SECONDS = 60;
const IN_SECONDS = 4;
const CYCLE_SECONDS = 10; // 4 in, 6 out. The ring animation in globals.css has the same timing.

export function BreathingSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="One calm minute">
      <BreathingMinute />
    </Sheet>
  );
}

function BreathingMinute() {
  const [second, setSecond] = useState(0);
  const done = second >= TOTAL_SECONDS;

  useEffect(() => {
    const timer = setInterval(() => setSecond((s) => Math.min(TOTAL_SECONDS, s + 1)), 1000);
    return () => clearInterval(timer);
  }, []);

  const word = done ? "Well done" : second % CYCLE_SECONDS < IN_SECONDS ? "Breathe in" : "Breathe out";
  return (
    <div className="flex flex-col items-center gap-4 pb-4">
      <div className="grid size-56 place-items-center">
        <div className={`col-start-1 row-start-1 size-52 rounded-full bg-mood/25 ${done ? "" : "breathe"}`} />
        <p className="col-start-1 row-start-1 text-xl font-extrabold">{word}</p>
      </div>
      <p className="text-soft">
        {done ? "That's the minute. Start when you like." : `${TOTAL_SECONDS - second} seconds left. No need to hold your breath.`}
      </p>
    </div>
  );
}
