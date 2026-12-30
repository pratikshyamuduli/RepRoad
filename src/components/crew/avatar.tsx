const FILL: Record<string, string> = {
  workout: "bg-workout/25",
  meals: "bg-meals/25",
  crew: "bg-crew/25",
  water: "bg-water/25",
  mood: "bg-mood/25",
};

export function Avatar({ name, colour }: { name: string | null; colour: string | null }) {
  return (
    <span aria-hidden className={`grid size-10 shrink-0 place-items-center rounded-full font-extrabold ${FILL[colour ?? ""] ?? FILL.crew}`}>
      {(name ?? "?").slice(0, 1).toUpperCase()}
    </span>
  );
}
