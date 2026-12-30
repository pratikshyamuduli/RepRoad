"use client";
// Opening animation. The timing is in globals.css. This file only handles tap to skip.
import { useState } from "react";
import { BRAND } from "@/lib/brand";
import { Logo } from "./logo";

export function Splash() {
  const [done, setDone] = useState(false);
  if (done) return null;

  return (
    <div
      aria-hidden
      className="splash absolute inset-0 z-50"
      onPointerDown={() => setDone(true)}
      onAnimationEnd={(event) => {
        // The parts inside also send this event. Only the last one, on the splash itself, counts.
        if (event.target === event.currentTarget) setDone(true);
      }}
    >
      <div className="splash-mark absolute inset-0 grid place-items-center">
        <Logo size={120} animated />
      </div>
      <p className="splash-word absolute inset-x-0 top-1/2 mt-20 text-center text-3xl font-extrabold tracking-tight">
        {BRAND.name}
      </p>
    </div>
  );
}
