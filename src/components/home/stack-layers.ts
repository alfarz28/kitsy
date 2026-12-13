import { STARTER_PRESETS } from '@/features/route-starter/presets';
import { TIERS } from '@/features/breakpoints/tiers';

export interface StackLayer {
  id: string;
  title: string;
  tag: string;
  description: string;
  to: string;
  ctaLabel: string;
  /** Left callout: what you copy. */
  file: string;
  fileNote: string;
  /** Right callout: what you get. */
  result: string;
  pills: [string, string];
}

const saas = STARTER_PRESETS.find((p) => p.id === 'saas')!;
const guarded = saas.routes.filter((r) => r.access !== 'public').length;

/** Bottom (index 0) to top, matching the isometric stack. */
export const STACK_LAYERS: StackLayer[] = [
  {
    id: 'tokens',
    title: 'Design Tokens',
    tag: 'Shadows, buttons & breakpoints',
    description: 'Color, elevation and breakpoint tokens with light and dark values. Everything above reads from this layer.',
    to: '/studio/tokens',
    ctaLabel: 'Token Studio',
    file: '_breakpoints.scss',
    fileNote: `${TIERS.length} tiers from ${TIERS[0].id} to ${TIERS[TIERS.length - 1].id}, with up(), down() and fluid()`,
    result: 'Token primitives · light and dark',
    pills: ['SCSS', 'TOKENS'],
  },
  {
    id: 'primitives',
    title: 'UI Primitives',
    tag: 'Components & charts',
    description: 'Inputs, cards, dialogs, tables, toasts and SVG charts, each with a live preview and keyboard support.',
    to: '/modules?category=components',
    ctaLabel: 'components',
    file: 'ChartCard.tsx',
    fileNote: 'Area, bar, line and donut in plain SVG, themed by --chart-1..5',
    result: 'Accessible interactive components',
    pills: ['CHARTS', 'A11Y'],
  },
  {
    id: 'layouts',
    title: 'Layouts & Routes',
    tag: 'App shells & route list',
    description: 'Generate the router, layout shells and page stubs from one typed route list, for React, Next.js, Vue or Angular.',
    to: '/studio/starter',
    ctaLabel: 'Route Starter',
    file: 'routeList.ts',
    fileNote: 'One source of truth for paths, layouts and nav',
    result: `${saas.routes.length} routes in the SaaS preset · ${guarded} guarded`,
    pills: ['ROUTES', 'NAV'],
  },
  {
    id: 'auth',
    title: 'Auth & RBAC',
    tag: 'Google OAuth & role guards',
    description: 'Server-side Google sign-in with state and PKCE, then roles checked by can() in the UI and on every API route.',
    to: '/studio/rbac',
    ctaLabel: 'RBAC Studio',
    file: 'google-oauth.ts',
    fileNote: 'state + PKCE (S256), id_token verified with jose',
    result: 'Auth, OAuth and RBAC foundations',
    pills: ['GUARDS', 'OAUTH'],
  },
  {
    id: 'output',
    title: 'Multi-Stack Output',
    tag: 'Multi-framework, zero lock-in',
    description: 'Every module ships as plain source files per stack. Copy them into your repo; there is no package to update.',
    to: '/modules',
    ctaLabel: 'all modules',
    file: 'snippets/<slug>/<stack>/',
    fileNote: 'Real files, parsed by the test suite before they ship',
    result: 'Frontend & backend idiomatic code',
    pills: ['NEXT.JS', 'VUE'],
  },
];
