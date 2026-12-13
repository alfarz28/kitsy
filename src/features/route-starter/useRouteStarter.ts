import { useCallback, useEffect, useState } from 'react';
import { readStorage, writeStorage } from '@/lib/storage';
import { getStarterPreset, presetConfig, STARTER_PRESETS } from './presets';
import { componentFromPath, normalizePath } from './routes';
import { FRAMEWORKS, type StarterConfig, type StarterFramework, type StarterOptions, type StarterRoute } from './types';

const STORAGE_KEY = 'kitsy:route-starter';

interface State {
  presetId: string;
  config: StarterConfig;
}

export interface StarterOverrides {
  preset?: string | null;
  framework?: string | null;
}

const isFramework = (v: unknown): v is StarterFramework => FRAMEWORKS.some((f) => f.id === v);

function isConfig(value: unknown): value is StarterConfig {
  const c = value as StarterConfig;
  return Boolean(c && typeof c.projectName === 'string' && c.options && isFramework(c.options.framework) && Array.isArray(c.routes));
}

function load(overrides: StarterOverrides): State {
  const presetFromUrl = STARTER_PRESETS.some((p) => p.id === overrides.preset) ? overrides.preset! : null;
  const frameworkFromUrl = isFramework(overrides.framework) ? overrides.framework : null;
  let state: State | null = null;
  if (!presetFromUrl) {
    try {
      const parsed = JSON.parse(readStorage(STORAGE_KEY) ?? 'null') as State | null;
      if (parsed && isConfig(parsed.config) && STARTER_PRESETS.some((p) => p.id === parsed.presetId)) state = parsed;
    } catch {
      // Corrupt storage falls back to the default preset.
    }
  }
  state ??= { presetId: presetFromUrl ?? 'saas', config: presetConfig(presetFromUrl ?? 'saas') };
  if (frameworkFromUrl) state = { ...state, config: { ...state.config, options: { ...state.config.options, framework: frameworkFromUrl } } };
  return state;
}

export function useRouteStarter(overrides: StarterOverrides = {}) {
  const [{ presetId, config }, setState] = useState<State>(() => load(overrides));

  useEffect(() => {
    writeStorage(STORAGE_KEY, JSON.stringify({ presetId, config }));
  }, [presetId, config]);

  const update = useCallback((fn: (c: StarterConfig) => StarterConfig) => setState((s) => ({ ...s, config: fn(s.config) })), []);

  /** Swaps routes and toggles but keeps the framework and language you picked. */
  const loadPreset = useCallback(
    (id: string) =>
      setState((s) => ({
        presetId: getStarterPreset(id).id,
        config: presetConfig(id, { framework: s.config.options.framework, typescript: s.config.options.typescript }),
      })),
    [],
  );

  const resetToPreset = useCallback(() => loadPreset(presetId), [loadPreset, presetId]);

  const setOption = <K extends keyof StarterOptions>(key: K, value: StarterOptions[K]) =>
    update((c) => ({ ...c, options: { ...c.options, [key]: value } }));

  const setProjectName = (projectName: string) => update((c) => ({ ...c, projectName }));

  const updateRoute = (id: string, patch: Partial<StarterRoute>) =>
    update((c) => ({ ...c, routes: c.routes.map((r) => (r.id === id ? { ...r, ...patch } : r)) }));

  /** Adds a route with a free path (`/new-page`, `/new-page-2`, ...). Returns its id for focusing. */
  const addRoute = (): string => {
    const ids = config.routes.map((r) => Number(r.id.replace(/\D/g, '')) || 0);
    const id = `r${Math.max(0, ...ids) + 1}`;
    const taken = new Set(config.routes.map((r) => normalizePath(r.path)));
    let path = '/new-page';
    for (let n = 2; taken.has(path); n++) path = `/new-page-${n}`;
    const inApp = config.routes.some((r) => r.layout === 'app');
    update((c) => ({
      ...c,
      routes: [
        ...c.routes,
        { id, path, label: 'New page', component: componentFromPath(path), layout: inApp ? 'app' : 'public', access: inApp && c.options.authGuard ? 'protected' : 'public', showInNav: true },
      ],
    }));
    return id;
  };

  const removeRoute = (id: string) => update((c) => (c.routes.length <= 1 ? c : { ...c, routes: c.routes.filter((r) => r.id !== id) }));

  const moveRoute = (id: string, delta: -1 | 1) =>
    update((c) => {
      const i = c.routes.findIndex((r) => r.id === id);
      const j = i + delta;
      if (i < 0 || j < 0 || j >= c.routes.length) return c;
      const routes = [...c.routes];
      [routes[i], routes[j]] = [routes[j], routes[i]];
      return { ...c, routes };
    });

  return { presetId, config, loadPreset, resetToPreset, setOption, setProjectName, updateRoute, addRoute, removeRoute, moveRoute };
}

export type RouteStarterApi = ReturnType<typeof useRouteStarter>;
