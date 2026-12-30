import type { ComponentProps } from "react";

export function Card({ className = "", ...props }: ComponentProps<"section">) {
  return <section className={`card rounded-[20px] p-5 ${className}`} {...props} />;
}
