import type { ComponentProps } from "react";

type PillProps = ComponentProps<"button"> & {
  /** For choices: the picked one is filled with the accent colour. */
  selected?: boolean;
};

export function Pill({ selected = false, className = "", type = "button", ...props }: PillProps) {
  const look = selected ? "bg-accent text-on-accent" : "bg-quiet text-text";
  return (
    <button
      type={type}
      aria-pressed={selected}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-bold transition-transform active:scale-[0.97] ${look} ${className}`}
      {...props}
    />
  );
}
