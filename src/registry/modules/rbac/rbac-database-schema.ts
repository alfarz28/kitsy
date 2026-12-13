import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'rbac-database-schema';

const rbacDatabaseSchema: ModuleDefinition = {
  slug,
  title: 'RBAC Database Schema',
  summary: 'Multi-tenant Prisma schema for roles, permissions and memberships, with inheritance resolved in SQL.',
  description:
    'When roles must be editable at runtime, they move from code to the database. Users join workspaces through memberships, each with one role; roles can be built-in or workspace-specific and inherit from a parent; permissions are resource:action pairs. A recursive CTE resolves the chain in one query, and adapters for NestJS and Express load it once per request.',
  category: 'rbac',
  tags: ['prisma', 'schema', 'multi-tenant', 'memberships', 'postgres', 'recursive cte'],
  supportsViewportSwitch: false,
  controls: [
    {
      type: 'segmented',
      key: 'tenancy',
      label: 'Tenancy',
      defaultValue: 'multi',
      options: [
        { label: 'Single tenant', value: 'single' },
        { label: 'Multi-tenant', value: 'multi' },
      ],
    },
  ],
  snippets: [
    snippet(slug, 'prisma', {
      dependencies: ['@prisma/client'],
      installCmd: 'npm install @prisma/client && npm install -D prisma tsx',
      notes: 'npx prisma migrate dev, then npx tsx prisma/seed.ts. For a single tenant, drop Workspace and Membership.workspaceId.',
      order: ['prisma/schema.prisma', 'prisma/seed.ts'],
    }),
    snippet(slug, 'ts', { dependencies: ['@prisma/client'], notes: 'Postgres recursive CTE; adjust quoting for MySQL.' }),
    snippet(slug, 'nestjs', { dependencies: ['@prisma/client'], notes: 'Uses permissions.repository.ts from the TS tab and your PrismaService.' }),
    snippet(slug, 'express', { dependencies: ['express', '@prisma/client'], notes: 'Router with mergeParams so :workspaceId reaches the middleware.' }),
  ],
  relatedSlugs: ['rbac-permission-engine', 'backend-rbac-middleware'],
};

export default rbacDatabaseSchema;
