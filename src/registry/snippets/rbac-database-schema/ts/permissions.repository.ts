import type { PrismaClient } from '@prisma/client';

export type PermissionSet = ReadonlySet<`${string}:${string}`>;

/**
 * Resolves a member's effective permissions in one workspace, following the role
 * inheritance chain with a recursive CTE (one round trip, cycle-safe via depth cap).
 */
export async function loadPermissions(prisma: PrismaClient, userId: string, workspaceId: string): Promise<{ roleKey: string; permissions: PermissionSet } | null> {
  const rows = await prisma.$queryRaw<Array<{ role_key: string; resource: string | null; action: string | null }>>`
    WITH RECURSIVE chain AS (
      SELECT r.id, r."parentId", r.key AS role_key, 0 AS depth
      FROM "Membership" m
      JOIN "Role" r ON r.id = m."roleId"
      WHERE m."userId" = ${userId} AND m."workspaceId" = ${workspaceId}
      UNION ALL
      SELECT p.id, p."parentId", chain.role_key, chain.depth + 1
      FROM "Role" p
      JOIN chain ON p.id = chain."parentId"
      WHERE chain.depth < 16
    )
    SELECT chain.role_key, perm.resource, perm.action
    FROM chain
    LEFT JOIN "RolePermission" rp ON rp."roleId" = chain.id
    LEFT JOIN "Permission" perm ON perm.id = rp."permissionId"
  `;

  if (rows.length === 0) return null; // not a member of this workspace
  const permissions = new Set<`${string}:${string}`>();
  for (const row of rows) {
    if (row.resource && row.action) permissions.add(`${row.resource}:${row.action}`);
  }
  return { roleKey: rows[0].role_key, permissions };
}

export function hasPermission(set: PermissionSet, action: string, resource: string): boolean {
  return set.has(`${resource}:${action}`);
}
