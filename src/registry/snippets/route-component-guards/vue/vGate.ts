import type { Directive } from 'vue';
import { checkAccess, type Requirement } from './route-access';
import { useSession } from './session';

/**
 * v-gate="{ permission: ['delete', 'projects'] }"
 * Removes the element from layout when access is missing. For a visible
 * disabled state, use the useAccess() composable below instead.
 */
export const vGate: Directive<HTMLElement, Requirement> = {
  mounted: apply,
  updated: apply,
};

function apply(el: HTMLElement, binding: { value: Requirement }) {
  const allowed = checkAccess(useSession().role.value, binding.value).ok;
  el.hidden = !allowed;
  el.setAttribute('aria-hidden', String(!allowed));
}

export function useAccess(req: Requirement) {
  const session = useSession();
  return () => checkAccess(session.role.value, req).ok;
}
