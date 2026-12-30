"use client";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { Player } from "@/components/player/player";
import { useDevice } from "@/lib/device";
import { useShowUps } from "@/lib/use-guest";
import { useToday } from "@/lib/use-today";

export default function SessionPage() {
  const router = useRouter();
  const loaded = useDevice() !== null;
  const today = useToday();
  const showUps = useShowUps();
  const firstVisit = loaded && !today;

  useEffect(() => {
    if (firstVisit) router.replace("/start");
  }, [firstVisit, router]);

  return today && <Player plan={today.plan} profile={today.profile} showUps={showUps} />;
}
