// Calls onPass with the seconds gone by, about four times a second, and keeps the screen on.
import { useEffect, useEffectEvent } from "react";

const EVERY_MS = 250;
const LONGEST_STEP = 1; // seconds. After a locked screen we do not jump ahead.

export function useClock(running: boolean, onPass: (seconds: number) => void) {
  const pass = useEffectEvent(onPass);

  useEffect(() => {
    if (!running) return;
    let last = performance.now();
    const timer = setInterval(() => {
      const now = performance.now();
      pass(Math.min(LONGEST_STEP, (now - last) / 1000));
      last = now;
    }, EVERY_MS);

    let stopped = false;
    let lock: WakeLockSentinel | undefined;
    navigator.wakeLock
      ?.request("screen")
      .then((got) => {
        if (stopped) return got.release();
        lock = got;
      })
      .catch(() => {}); // not supported, or low battery

    return () => {
      stopped = true;
      clearInterval(timer);
      lock?.release().catch(() => {});
    };
  }, [running]);
}
