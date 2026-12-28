"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";

export type ThemeMode = "light" | "dark";

export const THEME_STORAGE_KEY = "helhetlig-ros-theme-v1";

interface ThemeContextValue {
  theme: ThemeMode;
  mounted: boolean;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function applyThemeToDocument(mode: ThemeMode) {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  root.classList.toggle("dark", mode === "dark");
  root.dataset.theme = mode;
  root.style.colorScheme = mode;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    applyThemeToDocument("dark");
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, "dark");
    } catch {
      // Ignore storage failures in restricted contexts
    }
    setMounted(true);
  }, []);

  const setTheme = useCallback(() => {
    applyThemeToDocument("dark");
  }, []);

  const toggleTheme = useCallback(() => {
    applyThemeToDocument("dark");
  }, []);

  return (
    <ThemeContext.Provider value={{ theme: "dark", mounted, setTheme, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme må brukes innenfor ThemeProvider");
  }
  return ctx;
}
