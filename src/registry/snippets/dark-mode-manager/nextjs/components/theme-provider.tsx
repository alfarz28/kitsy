'use client';

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';

type Preference = 'light' | 'dark' | 'system';
type Resolved = 'light' | 'dark';

const ThemeContext = createContext<{ preference: Preference; resolved: Resolved; setPreference: (p: Preference) => void } | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  // Start from what the head script already applied, so nothing changes on hydration.
  const [preference, setPref] = useState<Preference>('system');
  const [resolved, setResolved] = useState<Resolved>('light');

  useEffect(() => {
    const stored = localStorage.getItem('theme');
    setPref(stored === 'light' || stored === 'dark' ? stored : 'system');
    setResolved(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
  }, []);

  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    const apply = () => {
      const next: Resolved = preference === 'system' ? (media.matches ? 'dark' : 'light') : preference;
      document.documentElement.classList.toggle('dark', next === 'dark');
      document.documentElement.style.colorScheme = next;
      setResolved(next);
    };
    apply();
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [preference]);

  const setPreference = useCallback((p: Preference) => {
    if (p === 'system') localStorage.removeItem('theme');
    else localStorage.setItem('theme', p);
    setPref(p);
  }, []);

  return <ThemeContext.Provider value={{ preference, resolved, setPreference }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme() must be used inside <ThemeProvider>');
  return ctx;
}
