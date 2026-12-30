"use client";
// The six onboarding questions. Each step gets the draft and a function to change it.
import { Check } from "lucide-react";
import { Choice } from "@/components/choice";
import type { Colour, Profile } from "@/lib/device";
import type { GoEasy, Level } from "@/lib/plan";
import { MINUTE_CHOICES } from "@/lib/rules";

export type StepProps = {
  draft: Profile;
  change: (part: Partial<Profile>) => void;
  isAdult: boolean;
  setIsAdult: (yes: boolean) => void;
};

const COLOUR_NAMES: [Colour, string, string][] = [
  ["workout", "Coral", "bg-workout"],
  ["meals", "Gold", "bg-meals"],
  ["crew", "Teal", "bg-crew"],
  ["water", "Blue", "bg-water"],
  ["mood", "Purple", "bg-mood"],
];

export function NameStep({ draft, change, isAdult, setIsAdult }: StepProps) {
  return (
    <>
      <label className="font-bold">
        Nickname
        <input
          className="field mt-2"
          value={draft.nickname}
          maxLength={20}
          autoComplete="off"
          placeholder="Not your full name"
          onChange={(event) => change({ nickname: event.target.value })}
        />
      </label>
      <Group label="Colour">
        <div className="flex gap-3">
          {COLOUR_NAMES.map(([colour, name, fill]) => (
            <button
              key={colour}
              type="button"
              aria-label={name}
              aria-pressed={draft.colour === colour}
              onClick={() => change({ colour })}
              className={`grid size-12 place-items-center rounded-full text-bg ${fill}`}
            >
              {draft.colour === colour && <Check size={22} strokeWidth={3} />}
            </button>
          ))}
        </div>
      </Group>
      <Choice selected={isAdult} onClick={() => setIsAdult(!isAdult)} className="flex min-h-13 items-center gap-3 text-left text-base">
        <span className={`grid size-6 shrink-0 place-items-center rounded-md border ${isAdult ? "border-accent bg-accent text-on-accent" : "border-soft"}`}>
          {isAdult && <Check size={16} strokeWidth={3} />}
        </span>
        I&apos;m 18 or older
      </Choice>
    </>
  );
}

const LEVELS: [Level, string, string][] = [
  ["new", "New to this", "We start light"],
  ["some", "Some experience", "A steady pace"],
  ["back", "Coming back after a break", "Light first, then up quickly"],
  ["regular", "Train regularly", "A full session"],
];

export function LevelStep({ draft, change }: StepProps) {
  return LEVELS.map(([level, name, note]) => (
    <Choice key={level} selected={draft.level === level} onClick={() => change({ level })} className="min-h-17 px-5 text-left">
      <span className="block text-base font-bold text-text">{name}</span>
      <span className="text-soft">{note}</span>
    </Choice>
  ));
}

export function TimeStep({ draft, change }: StepProps) {
  const { equipment } = draft;
  const toggle = (item: "chair" | "dumbbells") =>
    change({ equipment: equipment.includes(item) ? equipment.filter((e) => e !== item) : [...equipment, item] });

  return (
    <>
      <Group label="Days a week">
        <Row>
          {[2, 3, 4, 5].map((n) => (
            <Choice key={n} className="flex-1" selected={draft.daysPerWeek === n} onClick={() => change({ daysPerWeek: n })}>
              {n}
            </Choice>
          ))}
        </Row>
      </Group>
      <Group label="Minutes each time">
        <Row>
          {MINUTE_CHOICES.map((n) => (
            <Choice key={n} className="flex-1" selected={draft.minutes === n} onClick={() => change({ minutes: n })}>
              {n}
            </Choice>
          ))}
        </Row>
      </Group>
      <Group label="What do you have?">
        <Row>
          <Choice className="flex-1" selected={equipment.length === 0} onClick={() => change({ equipment: [] })}>
            Nothing
          </Choice>
          <Choice className="flex-1" selected={equipment.includes("chair")} onClick={() => toggle("chair")}>
            Chair
          </Choice>
          <Choice className="flex-1" selected={equipment.includes("dumbbells")} onClick={() => toggle("dumbbells")}>
            Dumbbells
          </Choice>
        </Row>
      </Group>
    </>
  );
}

/** Limits for the optional numbers. Outside them we ask again instead of guessing. */
export const BODY_FIELDS = [
  { key: "age", label: "Age", unit: "years", min: 18, max: 100 },
  { key: "heightCm", label: "Height", unit: "cm", min: 100, max: 230 },
  { key: "weightKg", label: "Weight", unit: "kg", min: 30, max: 250 },
] as const;

export function bodyProblem(draft: Profile) {
  const wrong = BODY_FIELDS.find(({ key, min, max }) => draft[key] !== null && (draft[key] < min || draft[key] > max));
  return wrong ? `${wrong.label} should be between ${wrong.min} and ${wrong.max} ${wrong.unit}, or empty.` : null;
}

export function BodyStep({ draft, change }: StepProps) {
  const problem = bodyProblem(draft);
  return (
    <>
      {BODY_FIELDS.map(({ key, label, unit }) => (
        <label key={key} className="font-bold">
          {label} <span className="font-medium text-soft">({unit})</span>
          <input
            className="field mt-2"
            inputMode="numeric"
            autoComplete="off"
            value={draft[key] ?? ""}
            onChange={(event) => {
              const digits = event.target.value.replace(/\D/g, "").slice(0, 3);
              change({ [key]: digits ? Number(digits) : null });
            }}
          />
        </label>
      ))}
      {problem && <p role="alert" className="text-sm font-semibold">{problem}</p>}
    </>
  );
}

const CARE: [GoEasy, string][] = [
  ["knees", "Knees"],
  ["back", "Back"],
  ["shoulders", "Shoulders"],
  ["wrists", "Wrists"],
  ["breathing", "Breathing"],
  ["heart", "Heart"],
  ["pregnancy", "Pregnancy or recently gave birth"],
  ["recovering", "Recovering from illness or surgery"],
  ["private", "Prefer not to say"],
];

export function CareStep({ draft, change }: StepProps) {
  const { goEasy } = draft;
  function toggle(item: GoEasy) {
    if (goEasy.includes(item)) return change({ goEasy: goEasy.filter((g) => g !== item) });
    // "Prefer not to say" and a real answer cannot both be true.
    change({ goEasy: item === "private" ? ["private"] : [...goEasy.filter((g) => g !== "private"), item] });
  }
  return (
    <div className="flex flex-wrap gap-2">
      {CARE.map(([item, name]) => (
        <Choice key={item} className="px-4" selected={goEasy.includes(item)} onClick={() => toggle(item)}>
          {name}
        </Choice>
      ))}
    </div>
  );
}

export function CycleStep({ draft, change }: StepProps) {
  return (
    <>
      <Choice selected={draft.cycleOn} onClick={() => change({ cycleOn: true })} className="min-h-17 px-5 text-left">
        <span className="block text-base font-bold text-text">Yes, please</span>
        <span className="text-soft">You log the start date and pick your tough days</span>
      </Choice>
      <Choice selected={!draft.cycleOn} onClick={() => change({ cycleOn: false })} className="min-h-17 px-5 text-left">
        <span className="block text-base font-bold text-text">No, thanks</span>
        <span className="text-soft">You can change this later in You</span>
      </Choice>
    </>
  );
}

function Group({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <p className="mb-2 font-bold">{label}</p>
      {children}
    </div>
  );
}

const Row = ({ children }: { children: React.ReactNode }) => <div className="flex gap-2">{children}</div>;
