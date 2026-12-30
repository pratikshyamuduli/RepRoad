"use client";
import { useDevice } from "@/lib/device";
import { Onboarding } from "./onboarding";

export default function StartPage() {
  const device = useDevice();
  // Wait for the saved answers, so editing starts with them already filled in.
  return device && <Onboarding saved={device.profile} />;
}
