export type TierId = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl';

export interface Tier {
  id: TierId;
  /** Lower bound in px (inclusive). */
  min: number;
  label: string;
  devices: string;
  columns: number;
  gutter: number;
  /** Container max-width in px, or null for fluid (100% minus gutters). */
  container: number | null;
  /** A typical viewport width in this tier, used to resolve fluid type in the inspector. */
  sample: number;
}

/** Mobile-first tiers. Same numbers as the SCSS map, the CSS file and every hook in this module. */
export const TIERS: Tier[] = [
  { id: 'xs', min: 0, label: 'Small mobile', devices: 'Phones in portrait', columns: 4, gutter: 16, container: null, sample: 375 },
  { id: 'sm', min: 640, label: 'Large mobile', devices: 'Large phones, small tablets in portrait', columns: 4, gutter: 16, container: 600, sample: 680 },
  { id: 'md', min: 768, label: 'Tablet', devices: 'Tablets, split-screen laptops', columns: 8, gutter: 24, container: 720, sample: 834 },
  { id: 'lg', min: 1024, label: 'Laptop', devices: 'Laptops, tablets in landscape', columns: 12, gutter: 24, container: 960, sample: 1180 },
  { id: 'xl', min: 1280, label: 'Desktop', devices: 'Desktop monitors', columns: 12, gutter: 32, container: 1200, sample: 1440 },
  { id: '2xl', min: 1536, label: 'Wide display', devices: 'Large and ultrawide monitors', columns: 12, gutter: 32, container: 1400, sample: 1920 },
];

export function tierAt(width: number): Tier {
  return [...TIERS].reverse().find((t) => width >= t.min) ?? TIERS[0];
}

export function nextTier(id: TierId): Tier | undefined {
  return TIERS[TIERS.findIndex((t) => t.id === id) + 1];
}

/** Upper bound for a "down"/"only" query: 0.02px below the next tier avoids overlap at fractional widths. */
export function maxFor(id: TierId): number | null {
  const next = nextTier(id);
  return next ? next.min - 0.02 : null;
}

export interface FluidStep {
  token: string;
  /** clamp(min, preferred, max) with rem and vw values. */
  minRem: number;
  baseRem: number;
  vw: number;
  maxRem: number;
}

export const FLUID_TYPE: FluidStep[] = [
  { token: '--text-h1', minRem: 2, baseRem: 1.4, vw: 2.6, maxRem: 3.5 },
  { token: '--text-h2', minRem: 1.5, baseRem: 1.2, vw: 1.4, maxRem: 2.25 },
  { token: '--text-h3', minRem: 1.25, baseRem: 1.1, vw: 0.6, maxRem: 1.5 },
  { token: '--text-body', minRem: 1, baseRem: 0.95, vw: 0.2, maxRem: 1.125 },
];

export function clampCss(s: FluidStep): string {
  return `clamp(${s.minRem}rem, ${s.baseRem}rem + ${s.vw}vw, ${s.maxRem}rem)`;
}

/** Resolved px size of a clamp() at a viewport width, assuming a 16px root. */
export function resolveFluid(s: FluidStep, viewport: number): number {
  const preferred = s.baseRem * 16 + (s.vw / 100) * viewport;
  return Math.min(s.maxRem * 16, Math.max(s.minRem * 16, preferred));
}

export function mediaRule(id: TierId, approach: 'up' | 'down'): { css: string; scss: string } {
  const tier = TIERS.find((t) => t.id === id)!;
  if (approach === 'up') {
    return tier.min === 0
      ? { css: '/* xs is the default: no media query needed */', scss: '/* xs is the base layer: write it outside any mixin */' }
      : { css: `@media (min-width: ${tier.min}px) { ... }`, scss: `@include up(${id}) { ... }` };
  }
  const max = maxFor(id);
  return max === null
    ? { css: '/* 2xl has no upper bound: use min-width instead */', scss: '/* 2xl has no upper bound: use up(2xl) instead */' }
    : { css: `@media (max-width: ${max}px) { ... }`, scss: `@include down(${id}) { ... }` };
}
