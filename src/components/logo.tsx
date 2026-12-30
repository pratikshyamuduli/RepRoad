// The RepRoad logo. The shapes are copied exactly from logo-dark.svg and logo-light.svg.
// Both files share the same shapes, so CSS variables pick the colours for the theme.
import { BRAND } from "@/lib/brand";

const line = { stroke: "var(--logo-ink)", strokeLinecap: "round", strokeLinejoin: "round" } as const;

type LogoProps = {
  size?: number;
  /** Adds the class names the splash animation needs. */
  animated?: boolean;
};

export function Logo({ size = 32, animated = false }: LogoProps) {
  const part = (name: string) => (animated ? `splash-${name}` : undefined);

  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" role="img" aria-label={BRAND.name}>
      <g className={part("button")}>
        <path d="M41 9H59" strokeWidth="9" {...line} />
        <path d="M50 10V22" strokeWidth="8" {...line} />
        <path d="M80 25L84 29" strokeWidth="8" {...line} />
      </g>
      <path
        className={part("ring")}
        pathLength={animated ? 1 : undefined}
        d="M23.7 40.6A31 31 0 1 1 19.5 62.4"
        strokeWidth="10"
        {...line}
      />
      <path className={part("arrow")} d="M18 23V41H36" strokeWidth="9" {...line} />
      <g className={part("road")}>
        <path
          transform="translate(53 59) scale(.86)"
          d="M-15 23C-16 10 2 8 1 -1C0 -8 -7 -10 -5 -21H2C1 -11 14 -10 15 1C16 12 7 14 11 23Z"
          fill="var(--workout)"
        />
      </g>
    </svg>
  );
}
