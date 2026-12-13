import type { FrameworkSnippet, ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';
import { clonePresetConfig } from '@/features/rbac-studio/presets';
import { generateRbacSnippets } from '@/features/rbac-studio/generators';

const slug = 'rbac-permission-engine';

/**
 * The TypeScript-family snippets are produced by the same generator as RBAC Studio,
 * from the SaaS preset, so this page and the studio can never disagree.
 */
const GENERATED_STACKS = ['ts', 'react', 'nextjs', 'vue', 'angular', 'express', 'nestjs'] as const;
const generated: FrameworkSnippet[] = generateRbacSnippets(clonePresetConfig('saas'))
  .filter((s) => (GENERATED_STACKS as readonly string[]).includes(s.stack))
  .map((s) => ({ ...s, notes: `${s.notes ?? ''} Generated from the SaaS Multi-Tenant preset; open RBAC Studio to edit the matrix.`.trim() }));

const ORDER = ['ts', 'js', 'react', 'nextjs', 'vue', 'angular', 'express', 'nestjs'];

const rbacPermissionEngine: ModuleDefinition = {
  slug,
  title: 'RBAC Permission Engine',
  summary: 'Typed can(role, action, resource) with role inheritance, effective permissions and a ForbiddenError.',
  description:
    'A small, dependency-free policy core: roles, resources and actions as literal types, direct grants per role, single-parent inheritance resolved at check time, getEffectivePermissions for UI, and assertCan for server code. Framework adapters wrap the same core. Edit the matrix visually in RBAC Studio and regenerate.',
  category: 'rbac',
  tags: ['rbac', 'permissions', 'can()', 'authorization', 'roles', 'inheritance'],
  featured: true,
  supportsViewportSwitch: false,
  controls: [
    {
      type: 'select',
      key: 'preset',
      label: 'Preset',
      defaultValue: 'saas',
      options: [
        { label: 'SaaS Multi-Tenant', value: 'saas' },
        { label: 'Content CMS', value: 'cms' },
        { label: 'E-Commerce Admin', value: 'ecommerce' },
        { label: 'Internal Ops', value: 'ops' },
      ],
    },
  ],
  snippets: [
    ...generated,
    snippet(slug, 'js', { notes: 'JSDoc-typed plain JavaScript with an explain() helper for audit logs.' }),
  ].sort((a, b) => ORDER.indexOf(a.stack) - ORDER.indexOf(b.stack)),
  relatedSlugs: ['route-component-guards', 'backend-rbac-middleware', 'rbac-database-schema'],
};

export default rbacPermissionEngine;
