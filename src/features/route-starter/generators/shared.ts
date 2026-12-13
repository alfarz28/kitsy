import type { CodeFile, CodeLanguage } from '@/registry/types';
import type { RouteLayout, StarterConfig, StarterOptions } from '../types';
import { layoutsInUse, prepareRoutes, projectSlug, uniqueComponents, type PreparedRoute } from '../routes';

export interface Ctx {
  o: StarterOptions;
  ts: boolean;
  tw: boolean;
  name: string;
  routes: PreparedRoute[];
  components: PreparedRoute[];
  layouts: RouteLayout[];
  /** Expression for the sign-in path, e.g. `ROUTES.LOGIN` or `'/'`. */
  loginExpr: string;
  /** Expression for the fallback path used when a role check fails. */
  homeExpr: string;
}

export function makeCtx(config: StarterConfig): Ctx {
  const routes = prepareRoutes(config.routes);
  const ts = config.options.framework === 'angular' ? true : config.options.typescript;
  const login = routes.find((r) => /login|sign-?in/.test(r.path)) ?? routes.find((r) => r.layout === 'auth');
  const home = routes.find((r) => r.path === '/') ?? routes.find((r) => r.access === 'public' && !r.path.includes(':'));
  return {
    o: { ...config.options, typescript: ts },
    ts,
    tw: config.options.tailwind,
    name: projectSlug(config.projectName),
    routes,
    components: uniqueComponents(routes),
    layouts: layoutsInUse(routes),
    loginExpr: login ? `ROUTES.${login.key}` : `'/'`,
    homeExpr: home ? `ROUTES.${home.key}` : `'/'`,
  };
}

/** Joins lines, dropping `false`/`null`/`undefined` so optional lines can be inlined. */
export function lines(...parts: (string | false | null | undefined)[]): string {
  return parts.filter((p): p is string => typeof p === 'string').join('\n');
}

export function q(value: string): string {
  return `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'`;
}

export function file(filename: string, language: CodeLanguage, code: string): CodeFile {
  return { filename, language, code: code.replace(/\n{3,}/g, '\n\n').trimEnd() + '\n' };
}

export function kebab(name: string): string {
  return name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

const CLASSES = {
  page: ['mx-auto max-w-3xl px-6 py-10', 'page'],
  title: ['text-2xl font-semibold tracking-tight', 'page-title'],
  muted: ['mt-2 text-sm text-zinc-600', 'muted'],
  header: ['flex items-center gap-6 border-b border-zinc-200 px-6 py-3', 'site-header'],
  brand: ['font-semibold', 'brand'],
  appShell: ['grid min-h-screen md:grid-cols-[220px_1fr]', 'app-shell'],
  sidebar: ['border-b border-zinc-200 p-4 md:border-b-0 md:border-r', 'app-sidebar'],
  authShell: ['grid min-h-screen place-items-center p-6', 'auth-shell'],
  navList: ['m-0 flex list-none gap-4 p-0', 'nav-list'],
  navListVertical: ['m-0 grid list-none gap-1 p-0', 'nav-list nav-list--vertical'],
  navLink: ['text-sm text-zinc-600 hover:text-zinc-900', 'nav-link'],
  navLinkActive: ['text-sm font-medium text-zinc-900', 'nav-link is-active'],
  activeOnly: ['font-medium text-zinc-900', 'is-active'],
  alert: ['mx-auto max-w-3xl px-6 py-10 text-sm text-red-700', 'page alert'],
} as const;

export type ClassKey = keyof typeof CLASSES;

export function cls(ctx: Ctx, key: ClassKey): string {
  return CLASSES[key][ctx.tw ? 0 : 1];
}

/** CSS entry file: Tailwind's import, or a small hand-written sheet for the class names above. */
export function cssFile(ctx: Ctx, filename: string): CodeFile {
  if (ctx.tw) return file(filename, 'css', '@import "tailwindcss";\n\n@layer base {\n  body {\n    @apply bg-white text-zinc-900 antialiased;\n  }\n}');
  return file(
    filename,
    'css',
    `:root {
  font-family: system-ui, -apple-system, 'Segoe UI', sans-serif;
  line-height: 1.5;
  color: #18181b;
  background: #ffffff;
}

body {
  margin: 0;
}

.site-header {
  display: flex;
  align-items: center;
  gap: 1.5rem;
  padding: 0.75rem 1.5rem;
  border-bottom: 1px solid #e4e4e7;
}

.brand {
  font-weight: 600;
}

.app-shell {
  display: grid;
  min-height: 100vh;
}

.app-sidebar {
  padding: 1rem;
  border-bottom: 1px solid #e4e4e7;
}

@media (min-width: 768px) {
  .app-shell {
    grid-template-columns: 220px 1fr;
  }
  .app-sidebar {
    border-bottom: 0;
    border-right: 1px solid #e4e4e7;
  }
}

.auth-shell {
  display: grid;
  min-height: 100vh;
  place-items: center;
  padding: 1.5rem;
}

.page {
  max-width: 48rem;
  margin: 0 auto;
  padding: 2.5rem 1.5rem;
}

.page-title {
  margin: 0;
  font-size: 1.5rem;
}

.muted {
  margin-top: 0.5rem;
  color: #52525b;
  font-size: 0.875rem;
}

.alert {
  color: #b91c1c;
}

.nav-list {
  display: flex;
  gap: 1rem;
  margin: 0;
  padding: 0;
  list-style: none;
}

.nav-list--vertical {
  flex-direction: column;
  gap: 0.25rem;
}

.nav-link {
  color: #52525b;
  font-size: 0.875rem;
  text-decoration: none;
}

.nav-link:hover,
.nav-link.is-active {
  color: #18181b;
}

.nav-link.is-active {
  font-weight: 600;
}`,
  );
}

/** routeList source shared by every framework; only the location differs. */
export function routeListFile(ctx: Ctx, filename: string): CodeFile {
  const { ts } = ctx;
  const keyLines = ctx.routes.map((r) => `  ${r.key}: ${q(r.path)},`);
  const routeLines = ctx.routes.map(
    (r) =>
      `  { path: ROUTES.${r.key}, label: ${q(r.label)}, component: ${q(r.component)}, layout: ${q(r.layout)}, access: ${q(r.access)}, showInNav: ${r.showInNav} },`,
  );
  const code = lines(
    ts
      ? `export type RouteLayout = 'public' | 'app' | 'auth';
export type RouteAccess = 'public' | 'protected' | 'role:admin';

export interface AppRouteConfig {
  path: string;
  label: string;
  /** Name of the page component rendered for this path. */
  component: string;
  layout: RouteLayout;
  access: RouteAccess;
  showInNav: boolean;
}`
      : `/**
 * @typedef {'public' | 'app' | 'auth'} RouteLayout
 * @typedef {'public' | 'protected' | 'role:admin'} RouteAccess
 * @typedef {{ path: string, label: string, component: string, layout: RouteLayout, access: RouteAccess, showInNav: boolean }} AppRouteConfig
 */`,
    '',
    '/** Every path in the app. Import these instead of writing path strings by hand. */',
    ts ? 'export const ROUTES = {' : 'export const ROUTES = Object.freeze({',
    ...keyLines,
    ts ? '} as const;' : '});',
    '',
    ts && 'export type AppPath = (typeof ROUTES)[keyof typeof ROUTES];',
    ts && '',
    !ts && '/** @type {AppRouteConfig[]} */',
    ts ? 'export const routeList: AppRouteConfig[] = [' : 'export const routeList = [',
    ...routeLines,
    '];',
    '',
    '/** Routes shown in navigation. Parameterised paths are skipped because they need a value. */',
    `export const NAV_ROUTES = routeList.filter((route) => route.showInNav && !route.path.includes(':'));`,
    '',
    `/** Fills \`:param\` segments, e.g. buildPath('/projects/:projectId', { projectId: '42' }). */`,
    ts
      ? 'export function buildPath(path: string, params: Record<string, string> = {}): string {'
      : 'export function buildPath(path, params = {}) {',
    ts
      ? `  return path.replace(/:(\\w+)/g, (_, key: string) => encodeURIComponent(params[key] ?? ''));`
      : `  return path.replace(/:(\\w+)/g, (_, key) => encodeURIComponent(params[key] ?? ''));`,
    '}',
  );
  return file(filename, ts ? 'ts' : 'js', code);
}

/** Session store body shared by React and Vue (framework-specific reactivity is added by the caller). */
export function sessionCore(ctx: Ctx, routeListImport: string): { types: string; storage: string; canAccess: string } {
  const { ts } = ctx;
  return {
    types: ts
      ? `export interface SessionUser {
  id: string;
  name: string;
  role: 'admin' | 'member';
}`
      : `/** @typedef {{ id: string, name: string, role: 'admin' | 'member' }} SessionUser */`,
    storage: lines(
      `const STORAGE_KEY = ${q(`${ctx.name}:session`)};`,
      '',
      ts ? 'function readStoredUser(): SessionUser | null {' : '/** @returns {SessionUser | null} */\nfunction readStoredUser() {',
      '  try {',
      ts
        ? `    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as SessionUser | null;`
        : `    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null');`,
      '  } catch {',
      '    return null;',
      '  }',
      '}',
    ),
    canAccess: lines(
      ts
        ? 'export function canAccess(access: RouteAccess, user: SessionUser | null): boolean {'
        : `/**\n * @param {import('${routeListImport}').RouteAccess} access\n * @param {SessionUser | null} user\n */\nexport function canAccess(access, user) {`,
      `  if (access === 'public') return true;`,
      '  if (!user) return false;',
      `  return access === 'role:admin' ? user.role === 'admin' : true;`,
      '}',
    ),
  };
}

export const STUB_SENTENCE = 'Replace this stub with the real page.';

export function setupHeader(ctx: Ctx, what: string): string {
  return lines('#!/usr/bin/env bash', `# Creates ${ctx.name} (${what}) and the folders the generated files go into.`, 'set -euo pipefail', '');
}
