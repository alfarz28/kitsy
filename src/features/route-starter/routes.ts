import type { RouteLayout, StarterConfig, StarterRoute } from './types';
import { LAYOUTS } from './types';

/** A route after sanitising, with its key in the generated ROUTES object. */
export interface PreparedRoute extends StarterRoute {
  key: string;
}

export interface RouteIssue {
  field: 'path' | 'label' | 'component';
  message: string;
}

/** Leading slash, no trailing slash, only URL-safe segments and `:param` placeholders. */
export function normalizePath(raw: string): string {
  const segments = raw
    .trim()
    .split('/')
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => (s.startsWith(':') ? `:${s.slice(1).replace(/\W/g, '')}` : s.toLowerCase().replace(/[^a-z0-9._-]/g, '-')))
    .filter((s) => s !== ':' && s !== '');
  return `/${segments.join('/')}`;
}

/** PascalCase identifier that always ends in "Page", so it never collides with generated helpers. */
export function toComponentName(raw: string): string {
  const words = raw.replace(/([a-z0-9])([A-Z])/g, '$1 $2').split(/[^A-Za-z0-9]+/).filter(Boolean);
  let name = words.map((w) => w[0].toUpperCase() + w.slice(1)).join('');
  if (!name) name = 'Untitled';
  if (/^\d/.test(name)) name = `Page${name}`;
  return name.endsWith('Page') ? name : `${name}Page`;
}

/** Plain text safe inside JSX, Vue and Angular templates and single-quoted strings. */
export function cleanLabel(raw: string): string {
  return raw.replace(/[{}<>`$"\\]/g, '').replace(/\s+/g, ' ').trim() || 'Untitled';
}

export function routeKey(path: string): string {
  if (path === '/') return 'HOME';
  return path
    .slice(1)
    .split('/')
    .map((s) => s.replace(/^:/, '').replace(/([a-z0-9])([A-Z])/g, '$1_$2'))
    .join('_')
    .replace(/[^A-Za-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .toUpperCase()
    .replace(/^(\d)/, 'R_$1');
}

export function componentFromPath(path: string): string {
  const p = normalizePath(path);
  if (p === '/') return 'HomePage';
  const words = p.slice(1).split('/').map((s) => (s.startsWith(':') ? 'detail' : s));
  return toComponentName(words.join(' '));
}

export function hasParams(path: string): boolean {
  return path.includes(':');
}

/** Sanitises every route and drops later duplicates of the same path, so generated routers are always valid. */
export function prepareRoutes(routes: StarterRoute[]): PreparedRoute[] {
  const seenPaths = new Set<string>();
  const usedKeys = new Set<string>();
  const out: PreparedRoute[] = [];
  for (const route of routes) {
    const path = normalizePath(route.path);
    if (seenPaths.has(path)) continue;
    seenPaths.add(path);
    const base = routeKey(path) || 'ROUTE';
    let key = base;
    for (let n = 2; usedKeys.has(key); n++) key = `${base}_${n}`;
    usedKeys.add(key);
    out.push({
      ...route,
      path,
      key,
      label: cleanLabel(route.label),
      component: toComponentName(route.component),
      layout: LAYOUTS.includes(route.layout) ? route.layout : 'public',
      access: route.access === 'protected' || route.access === 'role:admin' ? route.access : 'public',
    });
  }
  return out;
}

/** Editor-facing warnings. The generator still produces valid output when these exist. */
export function validateRoutes(routes: StarterRoute[]): Map<string, RouteIssue[]> {
  const issues = new Map<string, RouteIssue[]>();
  const add = (id: string, issue: RouteIssue) => issues.set(id, [...(issues.get(id) ?? []), issue]);
  const firstByPath = new Map<string, string>();
  for (const r of routes) {
    const path = normalizePath(r.path);
    if (!r.path.trim().startsWith('/')) add(r.id, { field: 'path', message: 'Paths start with a slash.' });
    else if (path !== r.path.trim()) add(r.id, { field: 'path', message: `Will be written as ${path}` });
    const first = firstByPath.get(path);
    if (first) add(r.id, { field: 'path', message: 'Duplicate path. Only the first one is generated.' });
    else firstByPath.set(path, r.id);
    if (!r.label.trim()) add(r.id, { field: 'label', message: 'Add a label for nav and page titles.' });
    if (toComponentName(r.component) !== r.component) add(r.id, { field: 'component', message: `Will be written as ${toComponentName(r.component)}` });
  }
  return issues;
}

export function projectSlug(name: string): string {
  return name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'my-app';
}

export function layoutsInUse(routes: PreparedRoute[]): RouteLayout[] {
  return LAYOUTS.filter((l) => routes.some((r) => r.layout === l));
}

/** One entry per distinct component, keeping the first route that uses it. */
export function uniqueComponents(routes: PreparedRoute[]): PreparedRoute[] {
  const seen = new Set<string>();
  return routes.filter((r) => (seen.has(r.component) ? false : (seen.add(r.component), true)));
}

export function cloneConfig(config: StarterConfig): StarterConfig {
  return { ...config, options: { ...config.options }, routes: config.routes.map((r) => ({ ...r })) };
}
