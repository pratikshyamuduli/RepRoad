"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";
import { Logo } from "@/components/logo";
import { Screen } from "@/components/screen";
import { ThemeIcon } from "@/components/theme-switch";
import { useToast } from "@/components/toast";
import { CheckInCard } from "@/components/today/check-in-card";
import { CycleCard } from "@/components/today/cycle-card";
import { RoadCard } from "@/components/today/road-card";
import { SessionCard } from "@/components/today/session-card";
import { WaterCard } from "@/components/today/water-card";
import { useDevice } from "@/lib/device";
import { greeting, hasLowMoodRun } from "@/lib/today";
import { useToday } from "@/lib/use-today";

export default function TodayPage() {
  const router = useRouter();
  const loaded = useDevice() !== null;
  const today = useToday();
  const firstVisit = loaded && !today;

  useEffect(() => {
    if (firstVisit) router.replace("/start");
  }, [firstVisit, router]);

  // When the session gets a new length, say so. The card may be scrolled out of view.
  const toast = useToast();
  const minutes = today?.day.choice === "normal" ? today.plan.minutes : undefined;
  const lastMinutes = useRef(minutes);
  // Not when the check-in is about to open the support screen.
  const quiet = today ? hasLowMoodRun(today.device.days) : false;
  useEffect(() => {
    if (!quiet && minutes && lastMinutes.current && minutes !== lastMinutes.current) {
      toast(`Today's session is now ${minutes} minutes`);
    }
    if (minutes) lastMinutes.current = minutes;
  }, [minutes, quiet, toast]);

  if (!today) return null;
  const { device, profile, date, day, plan } = today;

  return (
    <Screen
      title={greeting(profile.nickname)}
      top={
        <div className="flex h-11 items-center justify-between">
          <Logo size={32} />
          <ThemeIcon />
        </div>
      }
    >
      <SessionCard plan={plan} day={day} date={date} usualMinutes={profile.minutes} />
      <CheckInCard device={device} checkIn={day.checkIn} date={date} />
      {profile.cycleOn && <CycleCard cycle={device.cycle} date={date} />}
      <WaterCard water={device.water} glasses={day.glasses} date={date} />
      <RoadCard />
      <Link href="/support" className="mx-auto grid min-h-11 place-items-center px-3 text-sm font-semibold text-soft underline underline-offset-4">
        I&apos;m struggling
      </Link>
    </Screen>
  );
}
