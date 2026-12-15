"use client";

import { Moon, Sun } from "lucide-react";

export type ThemeMode = "day" | "night";

interface ThemeToggleProps {
  theme: ThemeMode;
  onToggle: () => void;
}

/** Segmented day/night theme switch synchronized with root class state. */
export function ThemeToggle({ theme, onToggle }: ThemeToggleProps) {
  const isNight = theme === "night";

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isNight ? "Switch to day mode" : "Switch to night mode"}
      aria-pressed={isNight}
      className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-card)] px-3.5 py-1.5 text-xs font-semibold tracking-wide text-[var(--text-primary)] shadow-xs transition-all hover:border-[var(--accent-indigo)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-indigo)] cursor-pointer"
    >
      <span
        className={`flex h-5 w-5 items-center justify-center rounded-full transition-colors ${
          isNight
            ? "bg-indigo-500/20 text-indigo-300"
            : "bg-amber-500/15 text-amber-600"
        }`}
      >
        {isNight ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
      </span>
      <span>{isNight ? "Night" : "Day"}</span>
    </button>
  );
}
