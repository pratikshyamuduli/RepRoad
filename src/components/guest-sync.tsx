"use client";
// Creates the guest quietly on the first visit, then keeps nickname, colour and level
// the same on the server. If the server is down it tries again on the next load.
import { useEffect } from "react";
import { toServerProfile, useDevice } from "@/lib/device";
import { flushSessions } from "@/lib/sessions";
import { useGuest } from "@/lib/use-guest";

export function GuestSync() {
  const device = useDevice();
  const profile = device?.profile;
  const waiting = device?.pending.length ?? 0;
  const { data: guest, mutate } = useGuest();

  useEffect(() => {
    if (!profile || !guest) return;
    const wanted = toServerProfile(profile);
    const same =
      guest.nickname === wanted.nickname &&
      guest.avatarColour === wanted.avatarColour &&
      guest.level === wanted.level;
    if (same) return;

    fetch("/api/me", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(wanted),
    })
      .then((response) => {
        if (response.ok) mutate({ ...guest, ...wanted }, { revalidate: false });
      })
      .catch(() => {}); // offline: the phone keeps its copy
  }, [profile, guest, mutate]);

  // Send finished sessions that did not reach the server. Wait for the guest first,
  // so two requests never create two guests.
  useEffect(() => {
    if (!guest || waiting === 0) return;
    flushSessions();
    window.addEventListener("online", flushSessions);
    window.addEventListener("focus", flushSessions);
    return () => {
      window.removeEventListener("online", flushSessions);
      window.removeEventListener("focus", flushSessions);
    };
  }, [guest, waiting]);

  return null;
}
