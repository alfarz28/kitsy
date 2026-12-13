import type { StackId } from '@/registry/types';

export interface PathStep {
  title: string;
  /** What you get from this step, in one line. */
  detail: string;
  /** Module slug (links to /modules/:slug) or an absolute app path for studios. */
  target: { kind: 'module'; slug: string } | { kind: 'studio'; to: string; label: string };
}

export interface ScaffoldingPath {
  id: string;
  label: string;
  stacks: StackId[];
  summary: string;
  steps: [PathStep, PathStep, PathStep, PathStep, PathStep];
}

const mod = (slug: string) => ({ kind: 'module' as const, slug });
const studio = (to: string, label: string) => ({ kind: 'studio' as const, to, label });

/**
 * Five steps per path, always in the same order: project and routes, layout,
 * auth and RBAC, core UI, utilities. Every target must exist and support at
 * least one of the path's stacks (checked in paths.test.ts).
 */
export const SCAFFOLDING_PATHS: ScaffoldingPath[] = [
  {
    id: 'react-saas',
    label: 'React + Vite SaaS',
    stacks: ['react'],
    summary: 'A signed-in product with marketing pages, a sidebar app and admin-only billing.',
    steps: [
      { title: 'Project & routes', detail: 'Vite + React Router v7 with a typed route list', target: studio('/studio/starter?preset=saas&framework=react', 'Route Starter') },
      { title: 'Layout shell', detail: 'Collapsible sidebar with a mobile drawer', target: mod('sidebar-shell') },
      { title: 'Auth & RBAC', detail: 'Route guards and component gates from one checkAccess()', target: mod('route-component-guards') },
      { title: 'Core UI', detail: 'Sortable, paginated table with row selection', target: mod('data-table') },
      { title: 'Utilities', detail: 'Typed fetch client with timeouts and error types', target: mod('typed-api-client') },
    ],
  },
  {
    id: 'next-product',
    label: 'Next.js App Router',
    stacks: ['nextjs'],
    summary: 'Route groups per layout, a proxy that guards protected paths, server-rendered pages.',
    steps: [
      { title: 'Project & routes', detail: 'create-next-app, route groups and a proxy guard', target: studio('/studio/starter?preset=saas&framework=nextjs', 'Route Starter') },
      { title: 'Layout shell', detail: 'Header variants with mobile menus', target: mod('navbar-templates') },
      { title: 'Auth & RBAC', detail: 'Typed can() engine shared by server and client', target: mod('rbac-permission-engine') },
      { title: 'Core UI', detail: 'Plan cards with a monthly/annual toggle', target: mod('pricing-table') },
      { title: 'Utilities', detail: 'Theme switching without a flash on load', target: mod('dark-mode-manager') },
    ],
  },
  {
    id: 'vue-admin',
    label: 'Vue 3 Admin',
    stacks: ['vue'],
    summary: 'Everything behind sign-in, with user and role screens limited to admins.',
    steps: [
      { title: 'Project & routes', detail: 'Vite + Vue Router with meta-driven layouts', target: studio('/studio/starter?preset=admin&framework=vue', 'Route Starter') },
      { title: 'Layout shell', detail: 'Sidebar shell for the admin area', target: mod('sidebar-shell') },
      { title: 'Auth & RBAC', detail: 'Router guards and a v-gate directive', target: mod('route-component-guards') },
      { title: 'Core UI', detail: 'Sortable table with search and row selection', target: mod('data-table') },
      { title: 'Utilities', detail: 'One zod schema for browser and server', target: mod('form-validation') },
    ],
  },
  {
    id: 'angular-portal',
    label: 'Angular Enterprise',
    stacks: ['angular'],
    summary: 'Standalone components, functional guards and signals throughout.',
    steps: [
      { title: 'Project & routes', detail: 'Angular CLI app with loadComponent routes', target: studio('/studio/starter?preset=admin&framework=angular', 'Route Starter') },
      { title: 'Layout shell', detail: 'Sidebar shell as standalone components', target: mod('sidebar-shell') },
      { title: 'Auth & RBAC', detail: 'Permission engine with an Angular service', target: mod('rbac-permission-engine') },
      { title: 'Core UI', detail: 'Native dialog modals with type-to-confirm', target: mod('modals-dialogs') },
      { title: 'Utilities', detail: 'Typed client plus an HttpClient interceptor', target: mod('typed-api-client') },
    ],
  },
  {
    id: 'rbac-api',
    label: 'Full-Stack RBAC API',
    stacks: ['express', 'nestjs', 'prisma'],
    summary: 'Roles in the database, middleware on every route, one policy shared with the UI.',
    steps: [
      { title: 'Model roles', detail: 'Design the role and permission matrix visually', target: studio('/studio/rbac', 'RBAC Studio') },
      { title: 'Database schema', detail: 'Prisma models for roles, permissions and memberships', target: mod('rbac-database-schema') },
      { title: 'Auth & RBAC', detail: '401 vs 403 handling for Express or NestJS', target: mod('backend-rbac-middleware') },
      { title: 'Policy core', detail: 'The same can() the frontend uses', target: mod('rbac-permission-engine') },
      { title: 'Utilities', detail: 'Validate request bodies with the same schema', target: mod('form-validation') },
    ],
  },
  {
    id: 'zero-framework',
    label: 'Zero-Framework Kit',
    stacks: ['html-css', 'js', 'ts'],
    summary: 'Plain HTML, CSS and a History API router you can read in one sitting.',
    steps: [
      { title: 'Project & routes', detail: 'Route list plus a small History API router', target: mod('project-route-setup') },
      { title: 'Layout shell', detail: 'Header markup with a mobile menu', target: mod('navbar-templates') },
      { title: 'Auth pages', detail: 'Sign-in form with field and server errors', target: mod('login-page') },
      { title: 'Core UI', detail: 'Five variants, four sizes, one focus ring', target: mod('button-styles') },
      { title: 'Utilities', detail: 'Theme switching without a flash on load', target: mod('dark-mode-manager') },
    ],
  },
];
