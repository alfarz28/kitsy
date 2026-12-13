// Plain JavaScript build of the "SaaS Multi-Tenant" policy from Kitsy RBAC Studio.
// Same semantics as the TypeScript version: direct grants plus single-parent inheritance.

export const ROLES = Object.freeze(['owner', 'admin', 'member', 'viewer']);
export const RESOURCES = Object.freeze(['users', 'projects', 'billing', 'settings']);
export const ACTIONS = Object.freeze(['create', 'read', 'update', 'delete']);

/** @typedef {'owner' | 'admin' | 'member' | 'viewer'} Role */
/** @typedef {'users' | 'projects' | 'billing' | 'settings'} Resource */
/** @typedef {'create' | 'read' | 'update' | 'delete'} Action */

/** Child role -> parent role. */
export const ROLE_INHERITANCE = Object.freeze({
  owner: 'admin',
  admin: 'member',
  member: 'viewer',
});

/** Direct grants only; inherited grants are resolved at check time. */
export const ROLE_PERMISSIONS = Object.freeze({
  owner: { billing: ['create', 'update', 'delete'], settings: ['delete'] },
  admin: { users: ['create', 'update', 'delete'], projects: ['delete'], billing: ['read'], settings: ['update'] },
  member: { projects: ['create', 'update'] },
  viewer: { users: ['read'], projects: ['read'], settings: ['read'] },
});

/** @param {unknown} value @returns {value is Role} */
export function isRole(value) {
  return typeof value === 'string' && ROLES.includes(value);
}

/** @param {Role} role @returns {Role[]} */
function roleChain(role) {
  const chain = [];
  let current = role;
  while (current && !chain.includes(current)) {
    chain.push(current);
    current = ROLE_INHERITANCE[current];
  }
  return chain;
}

/**
 * @param {Role} role
 * @param {Action} action
 * @param {Resource} resource
 */
export function can(role, action, resource) {
  return roleChain(role).some((r) => ROLE_PERMISSIONS[r]?.[resource]?.includes(action) ?? false);
}

/**
 * Same as can(), but also says why. Useful for audit logs and admin tooling.
 * @returns {{ allowed: boolean, grantedBy: Role | null, chain: Role[] }}
 */
export function explain(role, action, resource) {
  const chain = roleChain(role);
  const grantedBy = chain.find((r) => ROLE_PERMISSIONS[r]?.[resource]?.includes(action)) ?? null;
  return { allowed: grantedBy !== null, grantedBy, chain };
}

export class ForbiddenError extends Error {
  constructor(role, action, resource) {
    super(`Role "${role}" is not allowed to ${action} ${resource}`);
    this.name = 'ForbiddenError';
    this.status = 403;
  }
}

/** Throws ForbiddenError when the check fails. */
export function assertCan(role, action, resource) {
  if (!can(role, action, resource)) throw new ForbiddenError(role, action, resource);
}
