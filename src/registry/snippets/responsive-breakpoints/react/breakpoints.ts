/** Same numbers as _breakpoints.scss and breakpoints.css. Keep them in sync. */
export const BREAKPOINTS = {
  xs: 0,
  sm: 640,
  md: 768,
  lg: 1024,
  xl: 1280,
  '2xl': 1536,
} as const;

export type Breakpoint = keyof typeof BREAKPOINTS;

export const BREAKPOINT_ORDER = Object.keys(BREAKPOINTS) as Breakpoint[];

/** `(min-width: 768px)`; xs matches everything. */
export function upQuery(bp: Breakpoint): string {
  return BREAKPOINTS[bp] === 0 ? 'all' : `(min-width: ${BREAKPOINTS[bp]}px)`;
}

/** `(max-width: 1023.98px)` for down('md'): below the next tier, never overlapping up('lg'). */
export function downQuery(bp: Breakpoint): string {
  const next = BREAKPOINT_ORDER[BREAKPOINT_ORDER.indexOf(bp) + 1];
  return next ? `(max-width: ${BREAKPOINTS[next] - 0.02}px)` : 'all';
}

/** The tier a width falls into. */
export function matchBreakpoint(width: number): Breakpoint {
  let current: Breakpoint = 'xs';
  for (const bp of BREAKPOINT_ORDER) if (width >= BREAKPOINTS[bp]) current = bp;
  return current;
}

/** True when `current` is at or above `target`: isAtLeast('lg', 'md') === true. */
export function isAtLeast(current: Breakpoint, target: Breakpoint): boolean {
  return BREAKPOINT_ORDER.indexOf(current) >= BREAKPOINT_ORDER.indexOf(target);
}

/**
 * Calls `onChange` whenever the active tier changes. One matchMedia listener per tier
 * boundary instead of a resize listener firing on every pixel. Returns an unsubscribe.
 */
export function watchBreakpoint(onChange: (bp: Breakpoint) => void): () => void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return () => {};
  const lists = BREAKPOINT_ORDER.filter((bp) => BREAKPOINTS[bp] > 0).map((bp) => window.matchMedia(upQuery(bp)));
  const notify = () => onChange(matchBreakpoint(window.innerWidth));
  lists.forEach((l) => l.addEventListener('change', notify));
  notify();
  return () => lists.forEach((l) => l.removeEventListener('change', notify));
}
