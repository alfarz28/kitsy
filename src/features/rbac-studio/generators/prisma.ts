import type { CodeFile } from '@/registry/types';
import type { RbacConfig } from '../types';
import { header, key, list, q } from './shared';

export function generatePrisma(config: RbacConfig): CodeFile[] {
  const schema = `${header(config)}

generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id        String     @id @default(cuid())
  email     String     @unique
  name      String?
  roles     UserRole[]
  createdAt DateTime   @default(now())
}

model Role {
  id          String           @id @default(cuid())
  key         String           @unique
  description String?
  parentId    String?
  parent      Role?            @relation("RoleInheritance", fields: [parentId], references: [id], onDelete: SetNull)
  children    Role[]           @relation("RoleInheritance")
  permissions RolePermission[]
  users       UserRole[]
}

model Permission {
  id       String           @id @default(cuid())
  action   String
  resource String
  roles    RolePermission[]

  @@unique([action, resource])
  @@index([resource])
}

model RolePermission {
  roleId       String
  permissionId String
  role         Role       @relation(fields: [roleId], references: [id], onDelete: Cascade)
  permission   Permission @relation(fields: [permissionId], references: [id], onDelete: Cascade)

  @@id([roleId, permissionId])
  @@index([permissionId])
}

model UserRole {
  userId     String
  roleId     String
  user       User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  role       Role     @relation(fields: [roleId], references: [id], onDelete: Cascade)
  assignedAt DateTime @default(now())

  @@id([userId, roleId])
  @@index([roleId])
}
`;

  const roles = config.roles.map((r) => `  { key: ${q(r.id)}, parent: ${r.inheritsFrom ? q(r.inheritsFrom) : 'null'} },`).join('\n');
  const grants = config.roles
    .map((role) => {
      const g = config.grants[role.id] ?? {};
      const entries = config.resources.filter((r) => g[r]?.length).map((r) => `    ${key(r)}: ${list(g[r])},`);
      return entries.length ? `  ${key(role.id)}: {\n${entries.join('\n')}\n  },` : `  ${key(role.id)}: {},`;
    })
    .join('\n');

  const seed = `${header(config)}
// Run with: npx tsx prisma/seed-rbac.ts (or wire it to "prisma.seed" in package.json)
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const ROLES: Array<{ key: string; parent: string | null }> = [
${roles}
];

const RESOURCES = ${list(config.resources)};
const ACTIONS = ${list(config.actions)};

/** Direct grants per role. Inherited grants come from Role.parent at query time. */
const GRANTS: Record<string, Record<string, string[]>> = {
${grants}
};

async function main() {
  await prisma.$transaction(async (tx) => {
    for (const role of ROLES) {
      await tx.role.upsert({ where: { key: role.key }, update: {}, create: { key: role.key } });
    }
    for (const role of ROLES) {
      await tx.role.update({
        where: { key: role.key },
        data: { parent: role.parent ? { connect: { key: role.parent } } : { disconnect: true } },
      });
    }

    for (const resource of RESOURCES) {
      for (const action of ACTIONS) {
        await tx.permission.upsert({
          where: { action_resource: { action, resource } },
          update: {},
          create: { action, resource },
        });
      }
    }

    for (const role of ROLES) {
      const { id: roleId } = await tx.role.findUniqueOrThrow({ where: { key: role.key } });
      await tx.rolePermission.deleteMany({ where: { roleId } });
      for (const [resource, actions] of Object.entries(GRANTS[role.key] ?? {})) {
        for (const action of actions) {
          const permission = await tx.permission.findUniqueOrThrow({ where: { action_resource: { action, resource } } });
          await tx.rolePermission.create({ data: { roleId, permissionId: permission.id } });
        }
      }
    }
  });

  const total = Object.values(GRANTS).reduce((n, byResource) => n + Object.values(byResource).flat().length, 0);
  console.log(\`Seeded \${ROLES.length} roles, \${RESOURCES.length * ACTIONS.length} permissions, \${total} direct grants.\`);
}

main()
  .then(() => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
`;

  return [
    { filename: 'schema.prisma', language: 'prisma', code: schema },
    { filename: 'prisma/seed-rbac.ts', language: 'ts', code: seed },
  ];
}
