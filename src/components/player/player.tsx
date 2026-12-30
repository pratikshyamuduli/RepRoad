"use client";
// The session player: one move per screen. The rules are in src/lib/player.ts.
import { Pause, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useReducer, useState } from "react";
import { Button } from "@/components/button";
import { Sheet } from "@/components/sheet";
import type { Profile } from "@/lib/device";
import { DOCTOR_LINE, STOP_LINE, type Plan } from "@/lib/plan";
import { playerReducer, startPlayer } from "@/lib/player";
import { COUNTER_FOR } from "@/lib/rep-counter";
import { flushSessions, recordSession } from "@/lib/sessions";
import { useClock } from "@/lib/use-clock";
import { EndScreen } from "./end-screen";
import { MoveScreen } from "./move-screen";
import { RestScreen } from "./rest-screen";

type PlayerProps = { plan: Plan; profile: Profile; showUps: number };

export function Player(props: PlayerProps) {
  const router = useRouter();
  // Keep the plan and total from the start. Saving the session changes both.
  const [{ plan, profile, showUps, id }] = useState(() => ({ ...props, id: crypto.randomUUID() }));
  const [state, dispatch] = useReducer(playerReducer, plan, startPlayer);
  const { mode, paused, index, steps, done, seconds } = state;
  // The camera choice stays on for the next moves it can count.
  const [cameraOn, setCameraOn] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const kind = cameraOn && mode === "move" ? COUNTER_FOR[steps[index].move.exercise.id] : undefined;
  // The timer waits while the camera is starting or cannot see the person.
  const holding = kind !== undefined && steps[index].move.exercise.unit === "seconds" && !cameraReady;
  const running = (mode === "move" || mode === "rest") && !paused && !holding;
  const didSomething = Object.keys(done).length > 0;

  useClock(running, (passed) => dispatch({ type: "tick", seconds: passed }));

  // Going to another app pauses the session.
  useEffect(() => {
    const onHide = () => document.hidden && dispatch({ type: "pause", paused: true });
    document.addEventListener("visibilitychange", onHide);
    return () => document.removeEventListener("visibilitychange", onHide);
  }, []);

  // Save once at the end: on the phone first, then on the server.
  useEffect(() => {
    if (mode !== "end" || !didSomething) return;
    const list = Object.entries(done).map(([exerciseId, count]) => ({ exerciseId, count }));
    recordSession({ id, finishedAt: Date.now(), seconds: Math.round(seconds), done: list }, showUps);
    flushSessions();
  }, [mode, didSomething, done, seconds, id, showUps]);

  if (mode === "end") return <EndScreen didSomething={didSomething} />;

  const pause = () => dispatch({ type: "pause", paused: true });
  return (
    <main className="flex h-full flex-col px-5 pt-[calc(0.75rem+env(safe-area-inset-top))] pb-[calc(0.75rem+env(safe-area-inset-bottom))]">
      <div className="flex items-center gap-3">
        <button
          type="button"
          aria-label="Leave session"
          onClick={mode === "ready" ? () => router.push("/") : pause}
          className="-ml-2 grid size-11 shrink-0 place-items-center text-soft"
        >
          <X size={22} />
        </button>
        <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-quiet" role="progressbar" aria-label="Session progress" aria-valuenow={index} aria-valuemin={0} aria-valuemax={steps.length}>
          <div className="h-full origin-left bg-accent transition-transform duration-300" style={{ transform: `scaleX(${index / steps.length})` }} />
        </div>
        <button type="button" aria-label="Pause" onClick={pause} disabled={mode === "ready"} className="-mr-2 grid size-11 shrink-0 place-items-center text-soft disabled:invisible">
          <Pause size={22} />
        </button>
      </div>

      {mode === "rest" ? (
        <RestScreen next={steps[index + 1].move} left={state.restLeft} onReady={() => dispatch({ type: "endRest" })} />
      ) : (
        <MoveScreen key={`${index}-${steps[index].move.exercise.id}`} state={state} plan={plan} profile={profile} dispatch={dispatch} camera={{ kind, on: cameraOn, setOn: setCameraOn, setReady: setCameraReady }} />
      )}
      <p className="pt-2 text-center text-xs text-soft">
        {STOP_LINE} {plan.seeDoctor && mode === "ready" && DOCTOR_LINE}
      </p>

      <Sheet open={paused} onClose={() => dispatch({ type: "pause", paused: false })} title="Paused">
        <p className="mb-6 text-soft">Take the time you need. If you stop here, everything you did still counts.</p>
        <div className="flex flex-col gap-3">
          <Button onClick={() => dispatch({ type: "pause", paused: false })}>Keep going</Button>
          <Button variant="secondary" onClick={() => dispatch({ type: "finish" })}>
            Finish here
          </Button>
        </div>
      </Sheet>
    </main>
  );
}
