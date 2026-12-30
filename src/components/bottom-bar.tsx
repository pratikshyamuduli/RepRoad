"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { AppIcon, PersonIcon } from "./app-icon";

const TABS = [
  { href: "/", label: "Today", icon: <AppIcon name="consistency" size={24} road={false} /> },
  { href: "/crew", label: "Crew", icon: <AppIcon name="crew" size={24} road={false} /> },
  { href: "/play", label: "Play", icon: <AppIcon name="challenge" size={24} road={false} /> },
  { href: "/coach", label: "Coach", icon: <AppIcon name="coach" size={24} road={false} /> },
  { href: "/you", label: "You", icon: <PersonIcon size={24} /> },
];

export function BottomBar() {
  const path = usePathname();
  return (
    <nav
      aria-label="Main"
      className="absolute inset-x-4 bottom-[calc(1rem+env(safe-area-inset-bottom))] z-20 rounded-[26px] border border-line bg-glass backdrop-blur-xl"
    >
      <ul className="flex p-1.5">
        {TABS.map(({ href, label, icon }) => {
          const selected = path === href;
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={selected ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-1 rounded-[20px] text-[11px] font-bold transition-colors ${selected ? "text-accent" : "text-soft"}`}
              >
                {icon}
                {label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
