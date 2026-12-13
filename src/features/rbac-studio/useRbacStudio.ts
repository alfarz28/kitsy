import { useCallback, useEffect, useState } from 'react';
import { readStorage, writeStorage } from '@/lib/storage';
import { clonePresetConfig, RBAC_PRESETS } from './presets';
import { slugifyIdentifier, validParents } from './evaluator';
import type { RbacConfig } from './types';

const STORAGE_KEY = 'kitsy:rbac-studio';

interface StoredState {
  presetId: string;
  config: RbacConfig;
}

function isConfig(value: unknown): value is RbacConfig {
  const c = value as RbacConfig;
  return Boolean(c && Array.isArray(c.roles) && Array.isArray(c.resources) && Array.isArray(c.actions) && typeof c.grants === 'object' && c.roles.length && c.resources.length && c.actions.length);
}

function load(): StoredState {
  try {
    const parsed = JSON.parse(readStorage(STORAGE_KEY) ?? 'null') as StoredState | null;
    if (parsed && isConfig(parsed.config) && RBAC_PRESETS.some((p) => p.id === parsed.presetId)) return parsed;
  } catch {
    // Corrupt storage falls back to the default preset.
  }
  return { presetId: RBAC_PRESETS[0].id, config: clonePresetConfig(RBAC_PRESETS[0].id) };
}

export type AddResult = { ok: true; id: string } | { ok: false; error: string };

export function useRbacStudio() {
  const [{ presetId, config }, setState] = useState<StoredState>(load);

  useEffect(() => {
    writeStorage(STORAGE_KEY, JSON.stringify({ presetId, config }));
  }, [presetId, config]);

  const update = useCallback((fn: (c: RbacConfig) => RbacConfig) => setState((s) => ({ ...s, config: fn(s.config) })), []);

  const loadPreset = useCallback((id: string) => setState({ presetId: id, config: clonePresetConfig(id) }), []);
  const resetToPreset = useCallback(() => setState((s) => ({ presetId: s.presetId, config: clonePresetConfig(s.presetId) })), []);

  const addItem = (kind: 'roles' | 'resources' | 'actions', raw: string): AddResult => {
    const id = slugifyIdentifier(raw);
    if (!id) return { ok: false, error: 'Use letters, numbers or underscores.' };
    const existing = kind === 'roles' ? config.roles.map((r) => r.id) : config[kind];
    if (existing.includes(id)) return { ok: false, error: `"${id}" already exists.` };
    update((c) =>
      kind === 'roles'
        ? { ...c, roles: [...c.roles, { id, inheritsFrom: null }], grants: { ...c.grants, [id]: {} } }
        : { ...c, [kind]: [...c[kind], id] },
    );
    return { ok: true, id };
  };

  const removeRole = (id: string) =>
    update((c) => {
      if (c.roles.length <= 1) return c;
      const grants = { ...c.grants };
      delete grants[id];
      // Children of the removed role inherit from its parent instead, so effective access is preserved.
      const parent = c.roles.find((r) => r.id === id)?.inheritsFrom ?? null;
      return {
        ...c,
        roles: c.roles.filter((r) => r.id !== id).map((r) => (r.inheritsFrom === id ? { ...r, inheritsFrom: parent } : r)),
        grants,
      };
    });

  const removeResource = (id: string) =>
    update((c) => (c.resources.length <= 1 ? c : { ...c, resources: c.resources.filter((r) => r !== id) }));

  const removeAction = (id: string) => update((c) => (c.actions.length <= 1 ? c : { ...c, actions: c.actions.filter((a) => a !== id) }));

  const setParent = (roleId: string, parent: string | null) =>
    update((c) => {
      if (parent && !validParents(c, roleId).includes(parent)) return c;
      return { ...c, roles: c.roles.map((r) => (r.id === roleId ? { ...r, inheritsFrom: parent } : r)) };
    });

  const setGrant = (roleId: string, resource: string, action: string, granted: boolean) =>
    update((c) => {
      const current = c.grants[roleId]?.[resource] ?? [];
      const next = granted ? (current.includes(action) ? current : c.actions.filter((a) => a === action || current.includes(a))) : current.filter((a) => a !== action);
      return { ...c, grants: { ...c.grants, [roleId]: { ...c.grants[roleId], [resource]: next } } };
    });

  const setMany = (roleId: string, cells: Array<[resource: string, action: string]>, granted: boolean) =>
    update((c) => {
      const roleGrants = { ...(c.grants[roleId] ?? {}) };
      for (const [resource, action] of cells) {
        const current = roleGrants[resource] ?? [];
        roleGrants[resource] = granted ? c.actions.filter((a) => a === action || current.includes(a)) : current.filter((a) => a !== action);
      }
      return { ...c, grants: { ...c.grants, [roleId]: roleGrants } };
    });

  return { presetId, config, loadPreset, resetToPreset, addItem, removeRole, removeResource, removeAction, setParent, setGrant, setMany };
}

export type RbacStudioApi = ReturnType<typeof useRbacStudio>;
