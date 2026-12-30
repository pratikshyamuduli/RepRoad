import type { ComponentProps } from "react";

type ChoiceProps = ComponentProps<"button"> & {
  selected: boolean;
  /** Fill for the picked one. "mood" is the soft colour for check-ins. */
  tone?: "accent" | "mood";
};

const picked = {
  accent: "border-accent bg-accent-soft text-text",
  mood: "border-mood bg-mood/20 text-text",
};

/** An answer you can pick. Softer than a Pill, so the main button stays the loudest thing. */
export function Choice({ selected, tone = "accent", className = "", ...props }: ChoiceProps) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`min-h-11 rounded-[14px] border px-3 text-sm font-semibold transition-colors ${selected ? picked[tone] : "border-transparent bg-quiet text-soft"} ${className}`}
      {...props}
    />
  );
}
