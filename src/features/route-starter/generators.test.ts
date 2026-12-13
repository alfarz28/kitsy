import { describe, expect, it } from 'vitest';
import ts from 'typescript';
import { syntaxErrors } from '@/test/syntax';
import { STARTER_PRESETS, presetConfig } from './presets';
import { fileTree, generateStarterFiles } from './generators';
import { componentFromPath, normalizePath, prepareRoutes, routeKey, toComponentName, validateRoutes } from './routes';
import type { StarterConfig, StarterFramework, StarterOptions } from './types';

const FRAMEWORKS: StarterFramework[] = ['react', 'nextjs', 'vue', 'angular'];
const TOGGLES = ['tailwind', 'authGuard', 'layoutShell', 'lazy'] as const;

function withOptions(config: StarterConfig, patch: Partial<StarterOptions>): StarterConfig {
  return { ...config, options: { ...config.options, ...patch } };
}

function checkFiles(config: StarterConfig) {
  const files = generateStarterFiles(config);
  expect(files.length).toBeGreaterThan(3);
  expect(files[0].filename).toBe('01-setup.sh');
  expect(new Set(files.map((f) => f.filename)).size).toBe(files.length);
  for (const f of files) {
    expect(f.code.trim().length, f.filename).toBeGreaterThan(10);
    expect(syntaxErrors(f), f.filename).toEqual([]);
    expect(f.code, f.filename).not.toMatch(/TODO|FIXME|undefined undefined|\[object Object\]/);
    expect(f.code, f.filename).not.toContain('\u2014');
  }
  return files;
}

/** Transpiles the generated routeList to CommonJS and runs it. */
function loadRouteList(code: string) {
  const js = ts.transpileModule(code, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText;
  const module = { exports: {} as Record<string, unknown> };
  new Function('module', 'exports', js)(module, module.exports);
  return module.exports as {
    ROUTES: Record<string, string>;
    routeList: { path: string; showInNav: boolean }[];
    NAV_ROUTES: { path: string }[];
    buildPath: (path: string, params?: Record<string, string>) => string;
  };
}

describe('route starter generators', () => {
  for (const preset of STARTER_PRESETS) {
    for (const framework of FRAMEWORKS) {
      for (const typescript of [true, false]) {
        it(`${preset.id} / ${framework} / ${typescript ? 'ts' : 'js'} produces valid, deterministic files`, () => {
          const config = presetConfig(preset.id, { framework, typescript });
          const files = checkFiles(config);
          expect(generateStarterFiles(config)).toEqual(files);

          const list = files.find((f) => /route-?list\.(ts|js)$/i.test(f.filename));
          expect(list, 'routeList file').toBeDefined();
          const mod = loadRouteList(list!.code);
          const prepared = prepareRoutes(config.routes);
          expect(mod.routeList.map((r) => r.path)).toEqual(prepared.map((r) => r.path));
          expect(Object.values(mod.ROUTES)).toEqual(prepared.map((r) => r.path));
          expect(mod.NAV_ROUTES.every((r) => !r.path.includes(':'))).toBe(true);
          expect(mod.NAV_ROUTES.length).toBe(prepared.filter((r) => r.showInNav && !r.path.includes(':')).length);

          if (framework === 'angular') expect(files.every((f) => !/\.(js|jsx)$/.test(f.filename))).toBe(true);
          else if (!typescript) expect(files.some((f) => /\.(ts|tsx)$/.test(f.filename))).toBe(false);
        });
      }
    }
  }

  for (const framework of FRAMEWORKS) {
    it(`${framework}: every toggle combination parses`, () => {
      for (let mask = 0; mask < 1 << TOGGLES.length; mask++) {
        const patch = Object.fromEntries(TOGGLES.map((t, i) => [t, Boolean(mask & (1 << i))]));
        checkFiles(withOptions(presetConfig('saas', { framework, typescript: true }), patch));
        checkFiles(withOptions(presetConfig('admin', { framework, typescript: false }), patch));
      }
    });
  }

  it('Next.js maps params to dynamic segments and route groups', () => {
    const files = generateStarterFiles(presetConfig('saas', { framework: 'nextjs', typescript: true }));
    const names = files.map((f) => f.filename);
    expect(names).toContain('src/app/(app)/projects/[projectId]/page.tsx');
    expect(names).toContain('src/app/(public)/page.tsx');
    expect(names).toContain('src/proxy.ts');
  });

  it('auth guard and layout shell add and remove their files', () => {
    const on = generateStarterFiles(presetConfig('saas', { framework: 'react', typescript: true })).map((f) => f.filename);
    expect(on).toContain('src/auth/session.ts');
    expect(on).toContain('src/layouts/Layouts.tsx');
    expect(on).toContain('src/pages/DashboardPage.tsx');
    const off = generateStarterFiles(presetConfig('blank', { framework: 'react', typescript: true })).map((f) => f.filename);
    expect(off).not.toContain('src/auth/session.ts');
    expect(off).toContain('src/pages/PageStubs.tsx');
  });

  it('survives messy input', () => {
    const config = presetConfig('blank');
    config.routes = [
      { id: 'a', path: 'About Us//', label: 'About <us>', component: 'about us', layout: 'public', access: 'public', showInNav: true },
      { id: 'b', path: '/about-us', label: 'Duplicate', component: 'Dup', layout: 'app', access: 'protected', showInNav: true },
      { id: 'c', path: '/items/:id!', label: '', component: '9lives', layout: 'auth', access: 'role:admin', showInNav: false },
    ];
    for (const framework of FRAMEWORKS) {
      for (const tsMode of [true, false]) {
        for (const patch of [{}, { authGuard: true, layoutShell: true, lazy: true }]) {
          checkFiles(withOptions(config, { framework, typescript: tsMode, ...patch }));
        }
      }
    }
    expect(prepareRoutes(config.routes).map((r) => r.path)).toEqual(['/about-us', '/items/:id']);
    const issues = validateRoutes(config.routes);
    expect(issues.get('a')?.some((i) => i.field === 'path')).toBe(true);
    expect(issues.get('b')?.[0].message).toMatch(/Duplicate/);
    expect(issues.get('c')?.some((i) => i.field === 'label')).toBe(true);
  });

  it('empty route list still generates', () => {
    for (const framework of FRAMEWORKS) checkFiles({ ...presetConfig('blank', { framework, typescript: true }), routes: [] });
  });

  it('name helpers', () => {
    expect(normalizePath('/Settings/Billing/')).toBe('/settings/billing');
    expect(normalizePath('')).toBe('/');
    expect(toComponentName('user detail')).toBe('UserDetailPage');
    expect(toComponentName('DashboardPage')).toBe('DashboardPage');
    expect(routeKey('/projects/:projectId')).toBe('PROJECTS_PROJECT_ID');
    expect(componentFromPath('/audit-log')).toBe('AuditLogPage');
  });

  it('file tree lists folders before files', () => {
    const tree = fileTree(generateStarterFiles(presetConfig('saas')));
    expect(tree.children.at(-1)?.name).toBe('01-setup.sh');
    expect(tree.children[0].name).toBe('src');
  });
});
