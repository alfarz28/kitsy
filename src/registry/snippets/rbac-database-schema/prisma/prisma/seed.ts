import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// Built-in roles, lowest first so each parent exists before its child.
const ROLES = [
  { key: 'viewer', name: 'Viewer', parent: null, grants: ['users:read', 'projects:read', 'settings:read'] },
  { key: 'member', name: 'Member', parent: 'viewer', grants: ['projects:create', 'projects:update'] },
  { key: 'admin', name: 'Admin', parent: 'member', grants: ['users:create', 'users:update', 'users:delete', 'projects:delete', 'billing:read', 'settings:update'] },
  { key: 'owner', name: 'Owner', parent: 'admin', grants: ['billing:create', 'billing:update', 'billing:delete', 'settings:delete'] },
] as const;

async function main() {
  const ids = new Map<string, string>();

  for (const role of ROLES) {
    // Prisma cannot upsert on a compound unique that contains null, so find first.
    const existing = await prisma.role.findFirst({ where: { workspaceId: null, key: role.key } });
    const parentId = role.parent ? ids.get(role.parent)! : null;
    const saved = existing
      ? await prisma.role.update({ where: { id: existing.id }, data: { name: role.name, parentId } })
      : await prisma.role.create({ data: { key: role.key, name: role.name, parentId } });
    ids.set(role.key, saved.id);

    await prisma.rolePermission.deleteMany({ where: { roleId: saved.id } });
    for (const grant of role.grants) {
      const [resource, action] = grant.split(':');
      const permission = await prisma.permission.upsert({
        where: { resource_action: { resource, action } },
        create: { resource, action },
        update: {},
      });
      await prisma.rolePermission.create({ data: { roleId: saved.id, permissionId: permission.id } });
    }
  }
  console.log(`Seeded ${ROLES.length} built-in roles.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
