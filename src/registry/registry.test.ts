import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { ALL_MODULES, getModule } from './index';
import { CATEGORIES } from './categories';
import { STACKS } from './stacks';
import { PREVIEWS } from './previews';
import { syntaxErrors } from '@/test/syntax';

const REGISTRY_DIR = __dirname;
const SNIPPETS_DIR = join(REGISTRY_DIR, 'snippets');

describe('module registry', () => {
  it('has exactly 31 modules', () => {
    expect(ALL_MODULES).toHaveLength(31);
  });

  it('uses unique, URL-safe slugs', () => {
    const slugs = ALL_MODULES.map((m) => m.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it('covers all 6 categories and all 10 stacks', () => {
    expect(new Set(ALL_MODULES.map((m) => m.category))).toEqual(new Set(CATEGORIES.map((c) => c.id)));
    const used = new Set(ALL_MODULES.flatMap((m) => m.snippets.map((s) => s.stack)));
    expect(used).toEqual(new Set(STACKS.map((s) => s.id)));
  });

  it('only relates to modules that exist', () => {
    for (const m of ALL_MODULES) {
      for (const rel of m.relatedSlugs ?? []) expect(getModule(rel), `${m.slug} -> ${rel}`).toBeDefined();
    }
  });

  it('declares each stack at most once per module', () => {
    for (const m of ALL_MODULES) {
      const stacks = m.snippets.map((s) => s.stack);
      expect(new Set(stacks).size, m.slug).toBe(stacks.length);
    }
  });

  it('gives control defaults that match their options', () => {
    for (const m of ALL_MODULES) {
      const keys = m.controls.map((c) => c.key);
      expect(new Set(keys).size, m.slug).toBe(keys.length);
      for (const c of m.controls) {
        if (c.type !== 'boolean') expect(c.options.map((o) => o.value), `${m.slug}.${c.key}`).toContain(c.defaultValue);
      }
    }
  });
});

describe('snippets', () => {
  it('has at least one non-empty file for every declared stack', () => {
    for (const m of ALL_MODULES) {
      for (const s of m.snippets) {
        expect(s.files.length, `${m.slug}/${s.stack}`).toBeGreaterThan(0);
        for (const f of s.files) expect(f.code.trim().length, `${m.slug}/${s.stack}/${f.filename}`).toBeGreaterThan(40);
      }
    }
  });

  it('has no orphan snippet folders', () => {
    for (const slug of readdirSync(SNIPPETS_DIR)) {
      const m = getModule(slug);
      expect(m, `snippets/${slug} has no module`).toBeDefined();
      for (const stack of readdirSync(join(SNIPPETS_DIR, slug))) {
        expect(m!.snippets.some((s) => s.stack === stack), `snippets/${slug}/${stack} is not declared`).toBe(true);
      }
    }
  });

  it('contains no TODO stubs', () => {
    for (const m of ALL_MODULES) {
      for (const s of m.snippets) {
        for (const f of s.files) expect(/\bTODO\b|FIXME/.test(f.code), `${m.slug}/${s.stack}/${f.filename}`).toBe(false);
      }
    }
  });

  it('parses every TS, TSX, JS and Vue script block', () => {
    const errors = ALL_MODULES.flatMap((m) => m.snippets.flatMap((s) => s.files.flatMap((f) => syntaxErrors(f).map((e) => `${m.slug}/${s.stack}/${e}`))));
    expect(errors).toEqual([]);
  });

  it('only lists files in `order` that exist', () => {
    const missing: string[] = [];
    for (const cat of readdirSync(join(REGISTRY_DIR, 'modules'))) {
      for (const file of readdirSync(join(REGISTRY_DIR, 'modules', cat))) {
        const src = readFileSync(join(REGISTRY_DIR, 'modules', cat, file), 'utf8');
        const slug = /const slug = '([^']+)'/.exec(src)?.[1];
        const calls = src.matchAll(/snippet\(slug, '([\w-]+)',(?:(?!snippet\()[\s\S])*?order: \[([^\]]*)\]/g);
        for (const [, stack, list] of calls) {
          for (const name of list.match(/'([^']+)'/g) ?? []) {
            const rel = name.slice(1, -1);
            if (!existsSync(join(SNIPPETS_DIR, slug!, stack, rel))) missing.push(`${slug}/${stack}/${rel}`);
          }
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it('builds install commands from dependencies', () => {
    for (const m of ALL_MODULES) {
      for (const s of m.snippets) {
        if (s.dependencies?.length) expect(s.installCmd, `${m.slug}/${s.stack}`).toMatch(/^npm install /);
      }
    }
  });
});

describe('previews', () => {
  it('maps every module to a preview component', () => {
    for (const m of ALL_MODULES) expect(typeof PREVIEWS[m.slug], m.slug).toBe('function');
  });

  it('has no previews without a module', () => {
    for (const slug of Object.keys(PREVIEWS)) expect(getModule(slug), slug).toBeDefined();
  });
});
