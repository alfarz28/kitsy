import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { InteractiveStackHero } from './InteractiveStackHero';
import { STACK_LAYERS } from './stack-layers';

describe('interactive stack hero', () => {
  it('has the five layers in order with real routes', () => {
    expect(STACK_LAYERS.map((l) => l.title)).toEqual(['Design Tokens', 'UI Primitives', 'Layouts & Routes', 'Auth & RBAC', 'Multi-Stack Output']);
    for (const l of STACK_LAYERS) {
      expect(l.to).toMatch(/^\/(studio\/(tokens|starter|rbac)|modules(\?category=components)?)$/);
      expect(JSON.stringify(l)).not.toMatch(/—/);
    }
  });

  it('server-renders the panel, five steps, five slabs and a play control', () => {
    const html = renderToString(createElement(MemoryRouter, null, createElement(InteractiveStackHero)));
    expect(html.match(/aria-current="step"/g)).toHaveLength(1);
    expect(html.match(/<button/g)!.length).toBe(6);
    expect(html.match(/<title>/g)).toHaveLength(5);
    expect(html).toContain('aria-label="Play animation"');
    expect(html).toContain('Layouts &amp; Routes');
  });
});
