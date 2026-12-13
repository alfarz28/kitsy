/**
 * Three-way theme manager: 'light' | 'dark' | 'system'.
 * - Persists the preference (not the resolved value) in localStorage.
 * - Follows the OS while on 'system', including live changes.
 * - Syncs across tabs through the storage event.
 */
const KEY = 'theme';
const media = window.matchMedia('(prefers-color-scheme: dark)');
const listeners = new Set();

export function getPreference() {
  const v = localStorage.getItem(KEY);
  return v === 'light' || v === 'dark' ? v : 'system';
}

export function resolve(pref = getPreference()) {
  return pref === 'system' ? (media.matches ? 'dark' : 'light') : pref;
}

function apply() {
  const resolved = resolve();
  const root = document.documentElement;
  root.classList.add('theme-switching');
  root.classList.toggle('dark', resolved === 'dark');
  root.style.colorScheme = resolved;
  // Two frames later, transitions are allowed again.
  requestAnimationFrame(() => requestAnimationFrame(() => root.classList.remove('theme-switching')));
  listeners.forEach((fn) => fn({ preference: getPreference(), resolved }));
}

export function setPreference(pref) {
  if (pref === 'system') localStorage.removeItem(KEY);
  else localStorage.setItem(KEY, pref);
  apply();
}

/** @returns {() => void} unsubscribe */
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

media.addEventListener('change', () => getPreference() === 'system' && apply());
window.addEventListener('storage', (e) => e.key === KEY && apply());

// Wire up any [data-theme-switch] radiogroup on the page.
for (const group of document.querySelectorAll('[data-theme-switch]')) {
  const buttons = [...group.querySelectorAll('[data-theme-value]')];
  const sync = ({ preference }) => {
    for (const b of buttons) {
      const on = b.dataset.themeValue === preference;
      b.setAttribute('aria-checked', String(on));
      b.tabIndex = on ? 0 : -1;
    }
  };
  buttons.forEach((b) => b.addEventListener('click', () => setPreference(b.dataset.themeValue)));
  group.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const i = buttons.findIndex((b) => b.getAttribute('aria-checked') === 'true');
    const next = buttons[(i + (e.key === 'ArrowRight' ? 1 : buttons.length - 1)) % buttons.length];
    setPreference(next.dataset.themeValue);
    next.focus();
  });
  subscribe(sync);
  sync({ preference: getPreference() });
}
