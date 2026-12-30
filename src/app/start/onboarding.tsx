"use client";
// First-time questions, one per screen. The same screens are used to change answers later.
import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/button";
import { STARTER_PROFILE, updateDevice, type Profile } from "@/lib/device";
import { RoadProgress } from "./road-progress";
import { bodyProblem, BodyStep, CareStep, CycleStep, LevelStep, NameStep, TimeStep, type StepProps } from "./steps";

const STEPS: { title: string; note?: string; Body: (props: StepProps) => React.ReactNode }[] = [
  { title: "What should we call you?", Body: NameStep },
  { title: "Where are you now?", Body: LevelStep },
  { title: "What fits your week?", Body: TimeStep },
  { title: "Want a gentler start?", note: "Optional. We only use this to pick softer first moves. It stays on this phone.", Body: BodyStep },
  { title: "Anything to go easy on?", note: "Optional. We leave out moves that load these. It stays on this phone.", Body: CareStep },
  { title: "Cycle-aware sessions?", note: "Optional. Gentler sessions on the days you choose. It stays on this phone.", Body: CycleStep },
];

export function Onboarding({ saved }: { saved: Profile | null }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [draft, setDraft] = useState(saved ?? STARTER_PROFILE);
  const [isAdult, setIsAdult] = useState(saved !== null);

  const { title, note, Body } = STEPS[step];
  const isLast = step === STEPS.length - 1;
  const blocked = (step === 0 && !isAdult) || bodyProblem(draft) !== null;

  function finish() {
    // Skipping keeps whatever was already answered. That matters most for "go easy on".
    const safeDraft = bodyProblem(draft) ? { ...draft, age: null, heightCm: null, weightKg: null } : draft;
    updateDevice((device) => ({ ...device, profile: { ...safeDraft, nickname: draft.nickname.trim() } }));
    router.replace(saved ? "/you" : "/");
  }

  return (
    <main className="flex h-full flex-col px-5 pt-[calc(1.25rem+env(safe-area-inset-top))] pb-[calc(1rem+env(safe-area-inset-bottom))]">
      <div className="flex items-center gap-2">
        <button
          type="button"
          aria-label="Back"
          disabled={step === 0 && !saved}
          onClick={() => (step === 0 ? router.replace("/you") : setStep(step - 1))}
          className="-ml-2 grid size-11 shrink-0 place-items-center rounded-full text-soft disabled:invisible"
        >
          <ArrowLeft size={22} />
        </button>
        <RoadProgress step={step} />
      </div>

      <div key={step} className="screen-in -mx-5 flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-5 pt-6 pb-6">
        <div>
          <h1 className="text-3xl leading-tight font-extrabold tracking-tight">{title}</h1>
          {note && <p className="mt-2 text-soft">{note}</p>}
        </div>
        <Body draft={draft} change={(part) => setDraft({ ...draft, ...part })} isAdult={isAdult} setIsAdult={setIsAdult} />
      </div>

      <Button disabled={blocked} onClick={() => (isLast ? finish() : setStep(step + 1))}>
        {isLast ? (saved ? "Save" : "Take me to today") : "Next"}
      </Button>
      <button type="button" onClick={finish} className="mt-1 min-h-12 font-semibold text-soft underline underline-offset-4">
        {saved ? "Save and close" : "Skip, just start me off"}
      </button>
      {!isAdult && <p className="text-center text-xs text-soft">RepRoad is for people aged 18 or older. Skipping confirms you are.</p>}
    </main>
  );
}
