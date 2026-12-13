import type { RouteAccess, RouteLayout, StarterConfig, StarterOptions, StarterRoute } from './types';
import { cloneConfig } from './routes';

export interface StarterPreset {
  id: string;
  label: string;
  description: string;
  options: Omit<StarterOptions, 'framework' | 'typescript'>;
  routes: StarterRoute[];
}

type Row = [path: string, label: string, component: string, layout: RouteLayout, access: RouteAccess, showInNav: boolean];

const rows = (list: Row[]): StarterRoute[] =>
  list.map(([path, label, component, layout, access, showInNav], i) => ({ id: `r${i + 1}`, path, label, component, layout, access, showInNav }));

export const STARTER_PRESETS: StarterPreset[] = [
  {
    id: 'saas',
    label: 'SaaS Dashboard',
    description: 'Marketing pages, auth screens and a protected app area with an admin-only billing page.',
    options: { tailwind: true, authGuard: true, layoutShell: true, lazy: true },
    routes: rows([
      ['/', 'Home', 'HomePage', 'public', 'public', true],
      ['/pricing', 'Pricing', 'PricingPage', 'public', 'public', true],
      ['/login', 'Sign in', 'LoginPage', 'auth', 'public', false],
      ['/register', 'Create account', 'RegisterPage', 'auth', 'public', false],
      ['/dashboard', 'Dashboard', 'DashboardPage', 'app', 'protected', true],
      ['/projects', 'Projects', 'ProjectsPage', 'app', 'protected', true],
      ['/projects/:projectId', 'Project', 'ProjectDetailPage', 'app', 'protected', false],
      ['/settings', 'Settings', 'SettingsPage', 'app', 'protected', true],
      ['/settings/billing', 'Billing', 'BillingPage', 'app', 'role:admin', true],
    ]),
  },
  {
    id: 'marketing',
    label: 'Company / Marketing',
    description: 'Public pages only: a blog with detail routes and a contact page. No auth.',
    options: { tailwind: true, authGuard: false, layoutShell: true, lazy: false },
    routes: rows([
      ['/', 'Home', 'HomePage', 'public', 'public', true],
      ['/about', 'About', 'AboutPage', 'public', 'public', true],
      ['/services', 'Services', 'ServicesPage', 'public', 'public', true],
      ['/blog', 'Blog', 'BlogPage', 'public', 'public', true],
      ['/blog/:slug', 'Post', 'BlogPostPage', 'public', 'public', false],
      ['/contact', 'Contact', 'ContactPage', 'public', 'public', true],
    ]),
  },
  {
    id: 'admin',
    label: 'Admin + RBAC Portal',
    description: 'Everything behind sign-in, with user and role management limited to admins.',
    options: { tailwind: true, authGuard: true, layoutShell: true, lazy: true },
    routes: rows([
      ['/login', 'Sign in', 'LoginPage', 'auth', 'public', false],
      ['/', 'Overview', 'OverviewPage', 'app', 'protected', true],
      ['/users', 'Users', 'UsersPage', 'app', 'role:admin', true],
      ['/users/:userId', 'User', 'UserDetailPage', 'app', 'role:admin', false],
      ['/roles', 'Roles', 'RolesPage', 'app', 'role:admin', true],
      ['/audit-log', 'Audit log', 'AuditLogPage', 'app', 'role:admin', true],
      ['/profile', 'Profile', 'ProfilePage', 'app', 'protected', true],
    ]),
  },
  {
    id: 'blank',
    label: 'Minimal Blank',
    description: 'One home route and a 404, ready for you to add your own.',
    options: { tailwind: false, authGuard: false, layoutShell: false, lazy: false },
    routes: rows([['/', 'Home', 'HomePage', 'public', 'public', true]]),
  },
];

export function getStarterPreset(id: string): StarterPreset {
  return STARTER_PRESETS.find((p) => p.id === id) ?? STARTER_PRESETS[0];
}

export function presetConfig(id: string, base: Pick<StarterOptions, 'framework' | 'typescript'> = { framework: 'react', typescript: true }): StarterConfig {
  const preset = getStarterPreset(id);
  return cloneConfig({
    projectName: id === 'blank' ? 'my-app' : `${preset.id}-app`,
    options: { ...base, ...preset.options },
    routes: preset.routes,
  });
}
