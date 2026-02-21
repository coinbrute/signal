import { useCallback, useEffect, useState } from "react";

export type ThemeMode = "mist" | "night";

const THEME_STORAGE_KEY = "signal-theme";
const DEFAULT_THEME: ThemeMode = "mist";

function isThemeMode(value: string): value is ThemeMode {
  return value === "mist" || value === "night";
}

function readStoredTheme(): ThemeMode {
  if (typeof window === "undefined") {
    return DEFAULT_THEME;
  }

  const storage = window.localStorage;
  if (
    !storage ||
    typeof storage.getItem !== "function" ||
    typeof storage.setItem !== "function"
  ) {
    return DEFAULT_THEME;
  }

  const stored = storage.getItem(THEME_STORAGE_KEY);
  if (stored && isThemeMode(stored)) {
    return stored;
  }

  return DEFAULT_THEME;
}

export interface ThemeState {
  theme: ThemeMode;
  toggleTheme: () => void;
}

export function useTheme(): ThemeState {
  const [theme, setTheme] = useState<ThemeMode>(() => readStoredTheme());

  useEffect(() => {
    if (typeof window === "undefined") {
      return;
    }

    const storage = window.localStorage;
    if (storage && typeof storage.setItem === "function") {
      storage.setItem(THEME_STORAGE_KEY, theme);
    }
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((value) => (value === "mist" ? "night" : "mist"));
  }, []);

  return {
    theme,
    toggleTheme
  };
}
