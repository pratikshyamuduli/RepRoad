"use client";
import { Minus } from "lucide-react";
import { useEffect, useState, type Dispatch } from "react";
import { AppIcon } from "@/components/app-icon";
import { Button } from "@/components/button";
import type { Profile } from "@/lib/device";
import { swapMove, type Plan } from "@/lib/plan";
import type { PlayerAction, PlayerState } from "@/lib/player";
import { COUNTER_FOR, type CounterKind } from "@/lib/rep-counter";
import { CameraCounter } from "./camera-counter";
import { Figure } from "./figure";

type MoveScreenProps = {
  state: PlayerState;
  plan: Plan;
  profile: Profile;
  dispatch: Dispatch<PlayerAction>;
  camera: { kind?: CounterKind; on: boolean; setOn: (on: boolean) => void; setReady: (ready: boolean) => void };
};

const NEXT_AFTER_MS = 1200;

export function MoveScreen({ state, plan, profile, dispatch, camera }: MoveScreenProps) {
  const [problem, setProblem] = useState<string | null>(null);
  const { move, part } = state.steps[state.index];
  const { exercise, amount } = move;
  const { count, mode, paused } = state;
  const ready = mode === "ready";
  const timed = exercise.unit === "seconds";
  const easier = swapMove(move, "easier", profile, plan);
  const harder = swapMove(move, "harder", profile, plan);

  // With the camera the phone is out of reach, so go on when the last rep is done.
  const allDone = camera.kind !== undefined && !timed && !paused && count >= amount;
  useEffect(() => {
    if (!allDone) return;
    const timer = setTimeout(() => dispatch({ type: "next" }), NEXT_AFTER_MS);
    return () => clearTimeout(timer);
  }, [allDone, dispatch]);

  return (
    <div className="screen-in flex min-h-0 flex-1 flex-col">
      <div className="pt-2 text-center">
        <p className="text-sm font-semibold text-soft">{part}</p>
        <h1 className="text-2xl font-extrabold tracking-tight">{exercise.name}</h1>
      </div>

      <div className="relative min-h-0 flex-1 py-2">
        {camera.kind ? (
          <CameraCounter
            kind={camera.kind}
            showCount={timed}
            onRep={() => dispatch({ type: "rep" })}
            onReady={camera.setReady}
            onProblem={(message) => {
              setProblem(message);
              camera.setOn(false);
            }}
          />
        ) : (
          <Figure exerciseId={exercise.id} name={exercise.name} still={paused} />
        )}
        {COUNTER_FOR[exercise.id] && !ready && (
          <button
            type="button"
            onClick={() => {
              setProblem(null);
              camera.setOn(!camera.on);
            }}
            className="card absolute top-2 right-0 flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold"
          >
            {camera.on ? "Use taps" : <><AppIcon name="camera" size={20} /> Camera</>}
          </button>
        )}
      </div>
      {problem && <p role="alert" className="pb-2 text-center text-sm font-semibold">{problem}</p>}

      {timed ? <Timer count={count} amount={amount} ready={ready} /> : <TapCounter count={count} amount={amount} dispatch={dispatch} disabled={ready} />}

      {!camera.kind && <p className="py-2 text-center text-soft">{exercise.howTo}</p>}

      <div className={`flex justify-center gap-2 pb-3 ${camera.kind ? "pt-3" : "min-h-11"}`}>
        {!camera.kind && easier && <SwapButton label="Easier" name={easier.exercise.name} onClick={() => dispatch({ type: "swap", to: easier })} />}
        {!camera.kind && harder && <SwapButton label="Harder" name={harder.exercise.name} onClick={() => dispatch({ type: "swap", to: harder })} />}
      </div>

      {ready ? (
        <Button onClick={() => dispatch({ type: "begin" })}>Begin</Button>
      ) : (
        <Button onClick={() => dispatch({ type: "next" })}>{doneLabel(timed, count, amount)}</Button>
      )}
      <button type="button" onClick={() => dispatch({ type: "skip" })} className="min-h-11 font-semibold text-soft underline underline-offset-4">
        Skip this one
      </button>
    </div>
  );
}

function doneLabel(timed: boolean, count: number, amount: number) {
  if (timed) return "That's enough, next";
  if (count === 0) return `Done, all ${amount}`;
  return count < amount ? `Done with ${count}` : "Next";
}

function Timer({ count, amount, ready }: { count: number; amount: number; ready: boolean }) {
  const gettingReady = !ready && count < 0;
  return (
    <div className="text-center" role="timer">
      <p className="text-7xl leading-none font-extrabold tabular-nums">
        {gettingReady ? Math.ceil(-count) : Math.ceil(amount - Math.max(0, count))}
      </p>
      <p className="mt-1 text-sm font-semibold text-soft">{gettingReady ? "Get ready" : "seconds"}</p>
    </div>
  );
}

type TapCounterProps = { count: number; amount: number; disabled: boolean; dispatch: Dispatch<PlayerAction> };

/** The big number is the button. It is easy to hit without looking. */
function TapCounter({ count, amount, disabled, dispatch }: TapCounterProps) {
  return (
    <div className="relative">
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          dispatch({ type: "rep" });
          navigator.vibrate?.(20);
        }}
        aria-label={`Count one. ${count} of ${amount} done`}
        className="w-full rounded-[20px] bg-quiet py-4 text-center transition-transform active:scale-[0.98]"
      >
        <span className="block text-7xl leading-none font-extrabold tabular-nums">
          <span key={count} className={count > 0 ? "pop inline-block" : "inline-block"}>
            {count}
          </span>
          <span className="text-3xl text-soft"> / {amount}</span>
        </span>
        <span className="mt-1 block text-sm font-semibold text-soft">Tap here for each one</span>
      </button>
      {count > 0 && (
        <button type="button" onClick={() => dispatch({ type: "undo" })} aria-label="Take one away" className="absolute top-1 right-1 grid size-11 place-items-center text-soft">
          <Minus size={20} />
        </button>
      )}
    </div>
  );
}

function SwapButton({ label, name, onClick }: { label: string; name: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className="min-h-11 min-w-0 rounded-full bg-quiet px-4 text-sm font-semibold">
      <span className="text-soft">{label}:</span> {name}
    </button>
  );
}
