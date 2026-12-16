"use client";

import React from "react";
import { useTheme } from "@/context/ThemeContext";
import { Moon, Sun } from "lucide-react";

export function ThemeToggle({ compact = false }: { compact?: boolean }) {
  const { theme, mounted, toggleTheme } = useTheme();
  const isDark = mounted && theme === "dark";

  const label = !mounted
    ? "Bytt fargetema"
    : isDark
    ? "Bytt til lyst tema"
    : "Bytt til mørkt tema";

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={label}
      aria-pressed={isDark}
      title={label}
      className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-[6px] border-2 border-ax-border-input bg-ax-surface font-bold text-ax-text shadow-xs transition hover:border-ax-blue hover:bg-ax-blue-soft hover:text-ax-blue ${
        compact ? "px-3.5 py-2 text-xs sm:text-sm" : "px-4 py-2 text-sm"
      }`}
    >
      {!mounted ? (
        <Moon className="h-4 w-4 text-ax-text-subtle" />
      ) : isDark ? (
        <Sun className="h-4 w-4 text-ax-warn-dot" />
      ) : (
        <Moon className="h-4 w-4 text-ax-blue" />
      )}
      {!compact ? (
        <span className="hidden sm:inline">
          {!mounted ? "Tema" : isDark ? "Lyst tema" : "Mørkt tema"}
        </span>
      ) : (
        <span className="hidden sm:inline">
          {!mounted ? "Tema" : isDark ? "Lyst" : "Mørkt"}
        </span>
      )}
    </button>
  );
}
