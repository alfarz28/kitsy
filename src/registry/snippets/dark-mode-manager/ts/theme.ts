export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';
export interface ThemeState {
  preference: ThemePreference;
  resolved: ResolvedTheme;
}

const KEY = 'theme';

/**
 * Framework-agnostic store. Frameworks subscribe to it; the inline head script
 * in the HTML tab handles first paint before any of this loads.
 */
export function createThemeStore(storage: Storage = localStorage, root: HTMLElement = document.documentElement) {
  const media = window.matchMedia('(prefers-color-scheme: dark)');
  const listeners = new Set<(s: ThemeState) => void>();

  const readPreference = (): ThemePreference => {
    const v = storage.getItem(KEY);
    return v === 'light' || v === 'dark' ? v : 'system';
  };

  let state: ThemeState = compute(readPreference());

  function compute(preference: ThemePreference): ThemeState {
    return { preference, resolved: preference === 'system' ? (media.matches ? 'dark' : 'light') : preference };
  }

  function commit(next: ThemeState) {
    state = next;
    root.classList.toggle('dark', next.resolved === 'dark');
    root.style.colorScheme = next.resolved;
    listeners.forEach((l) => l(next));
  }

  const onMedia = () => state.preference === 'system' && commit(compute('system'));
  const onStorage = (e: StorageEvent) => e.key === KEY && commit(compute(readPreference()));
  media.addEventListener('change', onMedia);
  window.addEventListener('storage', onStorage);

  return {
    getState: () => state,
    setPreference(preference: ThemePreference) {
      if (preference === 'system') storage.removeItem(KEY);
      else storage.setItem(KEY, preference);
      commit(compute(preference));
    },
    subscribe(listener: (s: ThemeState) => void) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    destroy() {
      media.removeEventListener('change', onMedia);
      window.removeEventListener('storage', onStorage);
      listeners.clear();
    },
  };
}

export type ThemeStore = ReturnType<typeof createThemeStore>;
