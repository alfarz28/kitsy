import type { CategoryId, CategoryMeta } from './types';

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'tokens',
    label: 'Design Tokens & Styles',
    shortLabel: 'Tokens',
    description: 'Button systems, elevation scales, semantic surfaces and focus rings.',
    iconName: 'palette',
    order: 1,
  },
  {
    id: 'components',
    label: 'UI Components',
    shortLabel: 'Components',
    description: 'Form controls, cards, badges, dialogs, tabs, tables and toasts.',
    iconName: 'component',
    order: 2,
  },
  {
    id: 'layouts',
    label: 'Layout & Navigation',
    shortLabel: 'Layouts',
    description: 'Navbars, collapsible app shells, auth split screens and footers.',
    iconName: 'panels-top-left',
    order: 3,
  },
  {
    id: 'pages',
    label: 'Product Pages & Flows',
    shortLabel: 'Pages',
    description: 'Login, signup, password recovery, pricing, settings and error states.',
    iconName: 'app-window',
    order: 4,
  },
  {
    id: 'rbac',
    label: 'RBAC & Auth Modules',
    shortLabel: 'RBAC',
    description: 'Google sign-in, permission engines, route guards, server middleware and schemas.',
    iconName: 'shield-check',
    order: 5,
  },
  {
    id: 'utilities',
    label: 'Core Utilities & Starters',
    shortLabel: 'Utilities',
    description: 'Typed fetch client, form validation engine and dark mode manager.',
    iconName: 'wrench',
    order: 6,
  },
];

const BY_ID = new Map(CATEGORIES.map((c) => [c.id, c]));

export function getCategory(id: CategoryId): CategoryMeta {
  const meta = BY_ID.get(id);
  if (!meta) throw new Error(`Unknown category: ${id}`);
  return meta;
}

export function isCategoryId(value: unknown): value is CategoryId {
  return typeof value === 'string' && BY_ID.has(value as CategoryId);
}
