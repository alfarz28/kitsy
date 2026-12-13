import type { CodeFile } from '@/registry/types';
import type { RbacConfig } from '../types';
import { corePolicy, header, q, sampleCheck } from './shared';

export function generateVue(config: RbacConfig): CodeFile[] {
  const sample = sampleCheck(config);
  const lowest = [...config.roles].reverse().find((r) => !r.inheritsFrom)?.id ?? sample.role;

  const composable = `${header(config)}
import { computed, inject, provide, ref, type ComputedRef, type InjectionKey, type Ref } from 'vue';
import { can, type Action, type Resource, type Role } from '../rbac/policy';

export interface RbacState {
  role: Ref<Role | null>;
  setRole: (role: Role | null) => void;
  can: (action: Action, resource: Resource) => boolean;
}

export const RBAC_KEY: InjectionKey<RbacState> = Symbol('rbac');

export function createRbacState(initialRole: Role | null = null): RbacState {
  const role = ref<Role | null>(initialRole);
  return {
    role,
    setRole: (next) => {
      role.value = next;
    },
    can: (action, resource) => role.value !== null && can(role.value, action, resource),
  };
}

/** Call once in a root component (or use the rbac plugin) to share state with descendants. */
export function provideRbac(initialRole: Role | null = null): RbacState {
  const state = createRbacState(initialRole);
  provide(RBAC_KEY, state);
  return state;
}

export function useRbac(): RbacState {
  const state = inject(RBAC_KEY);
  if (!state) throw new Error('useRbac() needs provideRbac() or app.use(rbacPlugin) in an ancestor');
  return state;
}

export function usePermission(action: Action, resource: Resource): ComputedRef<boolean> {
  const { role } = useRbac();
  return computed(() => role.value !== null && can(role.value, action, resource));
}
`;

  const directive = `${header(config)}
import { watchEffect, type Directive, type WatchStopHandle } from 'vue';
import type { Action, Resource } from '../rbac/policy';
import type { RbacState } from '../composables/useRbac';

export type CanBinding = { action: Action; resource: Resource } | \`\${Action}:\${Resource}\`;

function parse(binding: CanBinding): { action: Action; resource: Resource } {
  if (typeof binding !== 'string') return binding;
  const [action, resource] = binding.split(':') as [Action, Resource];
  return { action, resource };
}

const stops = new WeakMap<HTMLElement, WatchStopHandle>();
const displays = new WeakMap<HTMLElement, string>();

/**
 * v-can="'${sample.action}:${sample.resource}'" or v-can="{ action: '${sample.action}', resource: '${sample.resource}' }".
 * Hides the element (display: none) while the current role lacks the permission and reacts to role changes.
 */
export function createVCan(state: RbacState): Directive<HTMLElement, CanBinding> {
  const bind = (el: HTMLElement, value: CanBinding) => {
    stops.get(el)?.();
    if (!displays.has(el)) displays.set(el, el.style.display);
    stops.set(
      el,
      watchEffect(() => {
        const { action, resource } = parse(value);
        el.style.display = state.can(action, resource) ? (displays.get(el) ?? '') : 'none';
      }),
    );
  };
  return {
    mounted: (el, binding) => bind(el, binding.value),
    updated: (el, binding) => {
      if (binding.value !== binding.oldValue) bind(el, binding.value);
    },
    unmounted: (el) => {
      stops.get(el)?.();
      stops.delete(el);
    },
  };
}
`;

  const plugin = `${header(config)}
import type { App, Plugin } from 'vue';
import type { Role } from '../rbac/policy';
import { RBAC_KEY, createRbacState } from '../composables/useRbac';
import { createVCan } from '../directives/vCan';

/**
 * app.use(rbacPlugin(${q(lowest)})) registers the shared state and the global v-can directive.
 * Call useRbac().setRole(user.role) after sign-in.
 */
export function rbacPlugin(initialRole: Role | null = null): Plugin {
  return {
    install(app: App) {
      const state = createRbacState(initialRole);
      app.provide(RBAC_KEY, state);
      app.directive('can', createVCan(state));
    },
  };
}
`;

  return [
    { filename: 'composables/useRbac.ts', language: 'ts', code: composable },
    { filename: 'directives/vCan.ts', language: 'ts', code: directive },
    { filename: 'plugins/rbac.ts', language: 'ts', code: plugin },
    { filename: 'rbac/policy.ts', language: 'ts', code: corePolicy(config) },
  ];
}
