import { describe, expect, it } from 'vitest';
import { getModule, moduleStacks } from '@/registry';
import { SCAFFOLDING_PATHS } from './paths';

describe('scaffolding paths', () => {
  it('has six paths of five steps with unique ids', () => {
    expect(SCAFFOLDING_PATHS).toHaveLength(6);
    expect(new Set(SCAFFOLDING_PATHS.map((p) => p.id)).size).toBe(6);
    for (const p of SCAFFOLDING_PATHS) expect(p.steps).toHaveLength(5);
  });

  it('links only to modules that exist and support the path stack', () => {
    for (const p of SCAFFOLDING_PATHS) {
      for (const step of p.steps) {
        if (step.target.kind !== 'module') {
          expect(step.target.to).toMatch(/^\/studio\/(starter|rbac|tokens)/);
          continue;
        }
        const m = getModule(step.target.slug);
        expect(m, `${p.id}: ${step.target.slug}`).toBeDefined();
        const stacks = moduleStacks(m!);
        expect(p.stacks.some((s) => stacks.includes(s)), `${p.id}: ${step.target.slug} supports ${stacks.join(',')}`).toBe(true);
      }
    }
  });
});
