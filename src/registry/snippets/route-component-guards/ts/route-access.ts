import { can, type Action, type Resource, type Role } from './rbac';

/** Declarative requirement attached to a route or a piece of UI. */
export type Requirement =
  | { permission: [Action, Resource] }
  | { anyOf: Array<[Action, Resource]> }
  | { allOf: Array<[Action, Resource]> }
  | { roles: Role[] };

export type AccessDecision =
  | { ok: true }
  | { ok: false; reason: 'unauthenticated' }
  | { ok: false; reason: 'forbidden'; missing: string[] };

/** Single source of truth for every router adapter (React Router, Vue Router, Angular, middleware). */
export function checkAccess(role: Role | null | undefined, req: Requirement | undefined): AccessDecision {
  if (!req) return { ok: true };
  if (!role) return { ok: false, reason: 'unauthenticated' };

  if ('roles' in req) {
    return req.roles.includes(role) ? { ok: true } : { ok: false, reason: 'forbidden', missing: [`role:${req.roles.join('|')}`] };
  }
  const checks = 'permission' in req ? [req.permission] : 'anyOf' in req ? req.anyOf : req.allOf;
  const missing = checks.filter(([a, r]) => !can(role, a, r)).map(([a, r]) => `${r}:${a}`);
  const ok = 'anyOf' in req ? missing.length < checks.length : missing.length === 0;
  return ok ? { ok: true } : { ok: false, reason: 'forbidden', missing };
}

/** Where to send a user who fails a check. */
export function redirectFor(decision: AccessDecision, currentPath: string): string | null {
  if (decision.ok) return null;
  return decision.reason === 'unauthenticated' ? `/login?callbackUrl=${encodeURIComponent(currentPath)}` : '/forbidden';
}
