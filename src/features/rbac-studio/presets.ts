import type { RbacConfig } from './types';

const CRUD = ['create', 'read', 'update', 'delete'];

export interface RbacPreset {
  id: string;
  label: string;
  description: string;
  config: RbacConfig;
}

export const RBAC_PRESETS: RbacPreset[] = [
  {
    id: 'saas',
    label: 'SaaS Multi-Tenant',
    description: 'Workspace roles where each tier inherits from the one below it.',
    config: {
      name: 'SaaS Multi-Tenant',
      roles: [
        { id: 'owner', inheritsFrom: 'admin' },
        { id: 'admin', inheritsFrom: 'member' },
        { id: 'member', inheritsFrom: 'viewer' },
        { id: 'viewer', inheritsFrom: null },
      ],
      resources: ['users', 'projects', 'billing', 'settings'],
      actions: CRUD,
      grants: {
        owner: { billing: ['create', 'update', 'delete'], settings: ['delete'] },
        admin: { users: ['create', 'update', 'delete'], projects: ['delete'], billing: ['read'], settings: ['update'] },
        member: { projects: ['create', 'update'] },
        viewer: { users: ['read'], projects: ['read'], settings: ['read'] },
      },
    },
  },
  {
    id: 'cms',
    label: 'Content CMS',
    description: 'Editorial workflow with a publish gate reserved for editors.',
    config: {
      name: 'Content CMS',
      roles: [
        { id: 'admin', inheritsFrom: 'editor' },
        { id: 'editor', inheritsFrom: 'author' },
        { id: 'author', inheritsFrom: 'viewer' },
        { id: 'viewer', inheritsFrom: null },
      ],
      resources: ['posts', 'media', 'comments', 'users'],
      actions: [...CRUD, 'publish'],
      grants: {
        admin: { users: ['create', 'read', 'update', 'delete'], media: ['delete'] },
        editor: { posts: ['update', 'delete', 'publish'], comments: ['update', 'delete'] },
        author: { posts: ['create'], media: ['create', 'update'], comments: ['create'] },
        viewer: { posts: ['read'], media: ['read'], comments: ['read'] },
      },
    },
  },
  {
    id: 'ecommerce',
    label: 'E-Commerce Admin',
    description: 'Store back office: catalog, orders, refunds and customer records.',
    config: {
      name: 'E-Commerce Admin',
      roles: [
        { id: 'store_owner', inheritsFrom: 'manager' },
        { id: 'manager', inheritsFrom: 'support' },
        { id: 'support', inheritsFrom: null },
        { id: 'fulfillment', inheritsFrom: null },
      ],
      resources: ['products', 'orders', 'customers', 'refunds', 'discounts'],
      actions: ['create', 'read', 'update', 'delete', 'export'],
      grants: {
        store_owner: { refunds: ['delete'], discounts: ['delete'], customers: ['delete', 'export'] },
        manager: { products: ['create', 'update', 'delete'], refunds: ['create', 'update'], discounts: ['create', 'read', 'update'], orders: ['export'] },
        support: { orders: ['read', 'update'], customers: ['read', 'update'], refunds: ['read'], products: ['read'] },
        fulfillment: { orders: ['read', 'update'], products: ['read'] },
      },
    },
  },
  {
    id: 'ops',
    label: 'Internal Ops',
    description: 'Back-office tooling with an auditor role that can only read.',
    config: {
      name: 'Internal Ops',
      roles: [
        { id: 'admin', inheritsFrom: 'operator' },
        { id: 'operator', inheritsFrom: 'auditor' },
        { id: 'auditor', inheritsFrom: null },
      ],
      resources: ['records', 'exports', 'webhooks', 'audit_logs'],
      actions: ['read', 'write', 'execute', 'delete'],
      grants: {
        admin: { records: ['delete'], webhooks: ['write', 'delete'], exports: ['delete'] },
        operator: { records: ['write'], exports: ['execute'], webhooks: ['execute'] },
        auditor: { records: ['read'], exports: ['read'], webhooks: ['read'], audit_logs: ['read'] },
      },
    },
  },
];

export function clonePresetConfig(id: string): RbacConfig {
  const preset = RBAC_PRESETS.find((p) => p.id === id) ?? RBAC_PRESETS[0];
  return structuredClone(preset.config);
}
