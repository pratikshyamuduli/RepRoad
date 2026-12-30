"use client";
// Creates the guest profile quietly on the first visit, whichever tab opens first.
import { useGuest } from "@/lib/use-guest";

export function GuestStarter() {
  useGuest();
  return null;
}
