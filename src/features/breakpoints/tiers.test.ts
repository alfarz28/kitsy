import { describe, expect, it } from 'vitest';
import { FLUID_TYPE, TIERS, maxFor, mediaRule, resolveFluid, tierAt } from './tiers';

describe('breakpoint tiers', () => {
  it('are ascending and cover every width', () => {
    for (let i = 1; i < TIERS.length; i++) expect(TIERS[i].min).toBeGreaterThan(TIERS[i - 1].min);
    expect(tierAt(0).id).toBe('xs');
    expect(tierAt(767).id).toBe('sm');
    expect(tierAt(768).id).toBe('md');
    expect(tierAt(5000).id).toBe('2xl');
    for (const t of TIERS) expect(tierAt(t.sample).id).toBe(t.id);
  });

  it('down() bounds never overlap the next tier', () => {
    expect(maxFor('md')).toBe(1023.98);
    expect(maxFor('2xl')).toBeNull();
    expect(mediaRule('lg', 'up').css).toBe('@media (min-width: 1024px) { ... }');
  });

  it('fluid type stays within its clamp bounds', () => {
    for (const s of FLUID_TYPE) {
      expect(resolveFluid(s, 320)).toBe(s.minRem * 16);
      expect(resolveFluid(s, 4000)).toBe(s.maxRem * 16);
    }
  });
});
