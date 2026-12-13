import { describe, expect, it } from 'vitest';
import { getModule } from '@/registry';
import { DOC_PAGES, adjacentDocs, getDoc } from './pages';
import { docToMarkdown, tocOf } from './markdown';
import { parseInline } from './inline';

const EXPECTED = ['', 'installation', 'responsive-breakpoints', 'google-oauth', 'rbac', 'theming'];

describe('docs', () => {
  it('has the six sections in order', () => {
    expect(DOC_PAGES.map((p) => p.path)).toEqual(EXPECTED);
    expect(getDoc(undefined)?.slug).toBe('introduction');
    expect(getDoc('google-oauth')?.title).toBe('Google OAuth Setup');
    expect(adjacentDocs(DOC_PAGES[0]).prev).toBeUndefined();
    expect(adjacentDocs(DOC_PAGES[5]).next).toBeUndefined();
  });

  for (const page of DOC_PAGES) {
    describe(page.slug, () => {
      it('has unique heading ids and a non-empty TOC', () => {
        const ids = tocOf(page).map((t) => t.id);
        expect(ids.length).toBeGreaterThan(2);
        expect(new Set(ids).size).toBe(ids.length);
        for (const id of ids) expect(id).toMatch(/^[a-z0-9-]+$/);
      });

      it('exports Markdown with every heading and no em dashes', () => {
        const md = docToMarkdown(page, 'https://example.com');
        expect(md.startsWith(`# ${page.title}\n`)).toBe(true);
        for (const h of tocOf(page)) expect(md).toContain(h.text);
        expect(md).not.toMatch(/—/);
        expect(md).not.toMatch(/\]\(\/[^)]/);
      });

      it('links only to routes and modules that exist', () => {
        const text = JSON.stringify(page.blocks);
        const internal = [...text.matchAll(/\]\((\/[^)\s]*)\)/g)].map((m) => m[1]);
        for (const href of internal) {
          const [path] = href.split(/[?#]/);
          if (path.startsWith('/modules/')) expect(getModule(path.slice(9)), href).toBeDefined();
          else if (path.startsWith('/docs/')) expect(getDoc(path.slice(6)), href).toBeDefined();
          else expect(['/', '/modules', '/charts', '/templates', '/docs', '/studio/starter', '/studio/rbac', '/studio/tokens']).toContain(path);
        }
        for (const b of page.blocks) if (b.type === 'snippets') expect(getModule(b.module)).toBeDefined();
      });
    });
  }

  it('parses inline bold, code and links', () => {
    expect(parseInline('a **b** `c` [d](/e) f').map((t) => t.kind)).toEqual(['text', 'bold', 'text', 'code', 'text', 'link', 'text']);
  });
});
