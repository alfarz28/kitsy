import { onScopeDispose, readonly, ref } from 'vue';
import { createThemeStore, type ThemePreference, type ThemeState } from './theme';

// One store for the whole app; components share it.
const store = createThemeStore();
const state = ref<ThemeState>(store.getState());
store.subscribe((s) => (state.value = s));

export function useTheme() {
  return {
    state: readonly(state),
    setPreference: (p: ThemePreference) => store.setPreference(p),
  };
}

/** Run something whenever the resolved theme changes (charts, maps, canvas). */
export function onThemeChange(fn: (s: ThemeState) => void) {
  const off = store.subscribe(fn);
  onScopeDispose(off);
}
