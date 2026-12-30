// Brand icons as inline SVG. The outline uses the text colour around it and the
// road uses the soft colour of its feature.
import { ICONS } from "@/data/icons";

export type IconName = keyof typeof ICONS;

type AppIconProps = {
  name: IconName;
  size?: number;
  /** Turn off at small sizes, such as in the bottom bar. */
  road?: boolean;
};

export function AppIcon({ name, size = 32, road = true }: AppIconProps) {
  const icon = ICONS[name];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" fill="none" aria-hidden>
      {icon.outline}
      {road && <g style={{ color: `var(--${icon.feature})` }}>{icon.road}</g>}
    </svg>
  );
}

/** The You tab. There is no brand file for a person, so this simple one matches the line style. */
export function PersonIcon({ size = 24 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      stroke="currentColor"
      strokeWidth="9"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <circle cx="50" cy="29" r="18" />
      <path d="M14 88C14 70 29 60 50 60C71 60 86 70 86 88Z" />
    </svg>
  );
}
