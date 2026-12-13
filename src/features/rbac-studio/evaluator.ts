import type { EffectiveCell, EvaluationResult, RbacConfig } from './types';

/** Role followed by its ancestors. Stops on cycles or unknown parents. */
export function inheritanceChain(config: RbacConfig, roleId: string): string[] {
  const byId = new Map(config.roles.map((r) => [r.id, r]));
  const chain: string[] = [];
  let current: string | null | undefined = roleId;
  while (current && byId.has(current) && !chain.includes(current)) {
    chain.push(current);
    current = byId.get(current)?.inheritsFrom;
  }
  return chain;
}

export function hasDirectGrant(config: RbacConfig, roleId: string, action: string, resource: string): boolean {
  return config.grants[roleId]?.[resource]?.includes(action) ?? false;
}

export function evaluate(config: RbacConfig, roleId: string, action: string, resource: string): EvaluationResult {
  const chain = inheritanceChain(config, roleId);
  const index = chain.findIndex((r) => hasDirectGrant(config, r, action, resource));
  if (index === 0) {
    return {
      allowed: true,
      grantedBy: roleId,
      path: [roleId],
      trace: `Allowed directly on role '${roleId}' for ${resource}:${action}`,
    };
  }
  if (index > 0) {
    const path = chain.slice(0, index + 1);
    return {
      allowed: true,
      grantedBy: chain[index],
      path,
      trace: `Allowed via inheritance: ${path.join(' → ')} → ${resource}:${action}`,
    };
  }
  const held = effectiveActions(config, roleId, resource);
  const inheritedNote = chain.length > 1 ? ` (checked ${chain.join(' → ')})` : '';
  return {
    allowed: false,
    grantedBy: null,
    path: chain,
    trace: `Denied: '${roleId}' has [${held.join(', ')}] on '${resource}', missing '${action}'${inheritedNote}`,
  };
}

export function effectiveActions(config: RbacConfig, roleId: string, resource: string): string[] {
  const chain = inheritanceChain(config, roleId);
  return config.actions.filter((a) => chain.some((r) => hasDirectGrant(config, r, a, resource)));
}

export function effectiveCell(config: RbacConfig, roleId: string, action: string, resource: string): EffectiveCell {
  if (hasDirectGrant(config, roleId, action, resource)) return { granted: true, direct: true, inheritedFrom: null };
  const ancestor = inheritanceChain(config, roleId)
    .slice(1)
    .find((r) => hasDirectGrant(config, r, action, resource));
  return { granted: Boolean(ancestor), direct: false, inheritedFrom: ancestor ?? null };
}

/** Roles that may become `roleId`'s parent without creating a cycle. */
export function validParents(config: RbacConfig, roleId: string): string[] {
  return config.roles.map((r) => r.id).filter((candidate) => candidate !== roleId && !inheritanceChain(config, candidate).includes(roleId));
}

export function slugifyIdentifier(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .replace(/^(\d)/, '_$1')
    .slice(0, 32);
}

/** Drops grants that reference removed roles, resources or actions, and parents that no longer exist. */
export function normalizeConfig(config: RbacConfig): RbacConfig {
  const roleIds = new Set(config.roles.map((r) => r.id));
  const grants: RbacConfig['grants'] = {};
  for (const role of config.roles) {
    const byResource: Record<string, string[]> = {};
    for (const resource of config.resources) {
      const actions = (config.grants[role.id]?.[resource] ?? []).filter((a) => config.actions.includes(a));
      if (actions.length) byResource[resource] = config.actions.filter((a) => actions.includes(a));
    }
    grants[role.id] = byResource;
  }
  return {
    ...config,
    roles: config.roles.map((r) => ({ ...r, inheritsFrom: r.inheritsFrom && roleIds.has(r.inheritsFrom) ? r.inheritsFrom : null })),
    grants,
  };
}
