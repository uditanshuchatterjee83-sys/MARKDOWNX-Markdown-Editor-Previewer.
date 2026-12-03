import { useCallback, useEffect, useState } from 'react';
import { readStorageString, STORAGE_KEYS, writeStorageString } from '../services/storageService';
import type { ThemeMode } from '../types/settings';

function getInitialTheme(): ThemeMode {
  const persisted = readStorageString(STORAGE_KEYS.THEME);
  if (persisted === 'light' || persisted === 'dark') {
    return persisted;
  }
  if (typeof window !== 'undefined' && typeof window.matchMedia === 'function') {
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }
  return 'light';
}

export function useTheme(): {
  theme: ThemeMode;
  setTheme: (next: ThemeMode) => void;
  toggleTheme: () => void;
} {
  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    root.dataset.theme = theme;
  }, [theme]);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
    try {
      writeStorageString(STORAGE_KEYS.THEME, next);
    } catch {
      // Non-fatal when storage is unavailable
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const next: ThemeMode = prev === 'dark' ? 'light' : 'dark';
      try {
        writeStorageString(STORAGE_KEYS.THEME, next);
      } catch {
        // Non-fatal
      }
      return next;
    });
  }, []);

  return { theme, setTheme, toggleTheme };
}
