"use client";
// A gentle water nudge while the app is open. It stops at the daily goal.
import { useEffect, useRef } from "react";
import { useDevice } from "@/lib/device";
import { notify } from "@/lib/notify";
import { WATER_NUDGE_MINUTES } from "@/lib/rules";
import { dateKey } from "@/lib/today";
import { useToast } from "./toast";

const CHECK_EVERY_MS = 30_000;

export function WaterReminder() {
  const device = useDevice();
  const toast = useToast();
  const lastNudge = useRef(0);
  const { remind, goal, lastGlassAt } = device?.water ?? { remind: false, goal: 0, lastGlassAt: 0 };
  const glasses = device?.days[dateKey()]?.glasses ?? 0;

  useEffect(() => {
    if (!remind || glasses >= goal) return;
    // Counting starts when the app opens, so it never nudges in the first second.
    const openedAt = Date.now();
    const timer = setInterval(() => {
      const since = Date.now() - Math.max(openedAt, lastGlassAt, lastNudge.current);
      if (since < WATER_NUDGE_MINUTES * 60_000) return;
      lastNudge.current = Date.now();
      toast("Time for a glass of water?");
      notify("Time for a glass of water?", "Only if you feel like it.");
    }, CHECK_EVERY_MS);
    return () => clearInterval(timer);
  }, [remind, goal, glasses, lastGlassAt, toast]);

  return null;
}
