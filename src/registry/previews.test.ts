import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { ALL_MODULES, defaultControlValues } from './index';
import { PREVIEWS } from './previews';
import type { ModuleDefinition, PreviewValues } from './types';

/** Every single-control variation on top of the defaults. */
function variations(m: ModuleDefinition): PreviewValues[] {
  const base = defaultControlValues(m);
  const out: PreviewValues[] = [base];
  for (const c of m.controls) {
    const values = c.type === 'boolean' ? [!c.defaultValue] : c.options.map((o) => o.value).filter((v) => v !== c.defaultValue);
    for (const v of values) out.push({ ...base, [c.key]: v });
  }
  return out;
}

describe('previews render without throwing', () => {
  for (const m of ALL_MODULES) {
    it(m.slug, () => {
      const Preview = PREVIEWS[m.slug];
      for (const values of variations(m)) {
        for (const theme of ['light', 'dark'] as const) {
          const html = renderToString(createElement(MemoryRouter, null, createElement(Preview, { values, theme })));
          expect(html.length, JSON.stringify(values)).toBeGreaterThan(100);
          expect(html).not.toMatch(/—/);
        }
      }
    });
  }
});
