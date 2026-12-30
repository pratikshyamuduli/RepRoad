import type { ComponentProps } from "react";

type ButtonProps = ComponentProps<"button"> & {
  /** Use one primary button per screen. */
  variant?: "primary" | "secondary";
};

const styles = {
  primary: "bg-accent text-on-accent",
  secondary: "border border-line bg-quiet text-text",
};

export function Button({ variant = "primary", className = "", type = "button", ...props }: ButtonProps) {
  return (
    <button
      type={type}
      className={`min-h-13 w-full rounded-[14px] px-5 text-base font-bold transition-transform active:scale-[0.98] disabled:opacity-50 ${styles[variant]} ${className}`}
      {...props}
    />
  );
}
