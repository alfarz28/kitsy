import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import App from '@/App';
import { DOC_PAGES, docHref } from '@/features/docs/pages';
import { ALL_MODULES } from '@/registry';

/** Server-renders the whole app at each route: catches render-time crashes in pages and the shell. */
const ROUTES = [
  '/',
  '/modules',
  '/modules/project-route-setup',
  '/modules/google-oauth-setup',
  '/charts',
  ...DOC_PAGES.map(docHref),
  '/docs/nope',
  '/templates', '/studio/starter', '/studio/starter?preset=admin&framework=vue', '/studio/rbac', '/studio/tokens', '/nope'];

describe('app routes render', () => {
  for (const path of ROUTES) {
    it(path, () => {
      const html = renderToString(createElement(MemoryRouter, { initialEntries: [path] }, createElement(App)));
      expect(html.length).toBeGreaterThan(1000);
      expect(html).toContain('<main');
      expect(html).not.toMatch(/—/);
    });
  }

  it('docs pages show their title, the TOC and the support card', () => {
    for (const page of DOC_PAGES) {
      const html = renderToString(createElement(MemoryRouter, { initialEntries: [docHref(page)] }, createElement(App)));
      expect(html).toContain(page.title.replace('&', '&amp;'));
      expect(html).toContain('On This Page');
      expect(html).toContain('Support Kitsy');
      expect(html).toContain('Copy Page');
    }
  });

  it('unknown doc slugs render the not found page', () => {
    const html = renderToString(createElement(MemoryRouter, { initialEntries: ['/docs/nope'] }, createElement(App)));
    expect(html).toContain('There is no doc page called');
  });

  it('every module page renders inside the docs layout', () => {
    for (const m of ALL_MODULES) {
      const html = renderToString(createElement(MemoryRouter, { initialEntries: [`/modules/${m.slug}`] }, createElement(App)));
      expect(html).toContain('id="source"');
      expect(html).not.toMatch(/—/);
    }
  });

  it('starter studio honours ?preset and ?framework', () => {
    const html = renderToString(createElement(MemoryRouter, { initialEntries: ['/studio/starter?preset=admin&framework=vue'] }, createElement(App)));
    expect(html).toContain('src/router/routeList.ts');
    expect(html).toContain('/audit-log');
  });

  it('home hero renders the header and the layered stack card', () => {
    const html = renderToString(createElement(MemoryRouter, { initialEntries: ['/'] }, createElement(App)));
    expect(html).toContain('Production foundations you own, across every stack.');
    expect(html).toContain('Browse modules');
    expect(html).toContain('Stack layers');
  });
});
