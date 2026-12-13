import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from 'react';
import { createThemeStore, type ThemePreference, type ThemeState } from './theme';

interface ThemeContextValue extends ThemeState {
  setPreference: (p: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

/** Keep the inline head script from the HTML tab in index.html for a flash-free first paint. */
export function ThemeProvider({ children }: { children: ReactNode }) {
  const store = useMemo(() => createThemeStore(), []);
  useEffect(() => () => store.destroy(), [store]);
  const state = useSyncExternalStore(store.subscribe, store.getState);
  const value = useMemo(() => ({ ...state, setPreference: store.setPreference }), [state, store]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme() must be used inside <ThemeProvider>');
  return ctx;
}

const OPTIONS: { value: ThemePreference; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
];

export function ThemeSwitch() {
  const { preference, setPreference } = useTheme();
  return (
    <div role="radiogroup" aria-label="Theme" className="inline-flex gap-1 rounded-lg border border-zinc-200 p-1 dark:border-zinc-800">
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={preference === o.value}
          onClick={() => setPreference(o.value)}
          className={`rounded-md px-3 py-1.5 text-sm ${preference === o.value ? 'bg-white shadow-sm dark:bg-zinc-800' : 'text-zinc-500'}`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
