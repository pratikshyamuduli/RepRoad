"use client";
import { Moon, Sun } from "lucide-react";
import { useSyncExternalStore } from "react";
import { onThemeChange, readTheme, setTheme, type Theme } from "@/lib/theme";
import { Pill } from "./pill";

function useTheme() {
  return useSyncExternalStore<Theme>(onThemeChange, readTheme, () => "dark");
}

/** Small icon for the top of Today. */
export function ThemeIcon() {
  const next = useTheme() === "dark" ? "light" : "dark";
  const Icon = next === "light" ? Sun : Moon;
  return (
    <button
      type="button"
      onClick={() => setTheme(next)}
      aria-label={`Switch to ${next} theme`}
      className="-mr-2 grid size-11 place-items-center rounded-full text-soft"
    >
      <Icon size={20} />
    </button>
  );
}

/** Dark or Light choice for the You tab. */
export function ThemePicker() {
  const theme = useTheme();
  return (
    <div className="flex gap-2" role="group" aria-label="Theme">
      <Pill className="flex-1" selected={theme === "dark"} onClick={() => setTheme("dark")}>
        <Moon size={16} /> Dark
      </Pill>
      <Pill className="flex-1" selected={theme === "light"} onClick={() => setTheme("light")}>
        <Sun size={16} /> Light
      </Pill>
    </div>
  );
}
