export type RouteAccess = 'public' | 'protected' | 'role:admin';

export interface AppRouteConfig {
  path: string;
  label: string;
  access: RouteAccess;
  showInNav: boolean;
  /** Returns the page markup. Params come from `:name` segments in the path. */
  render: (params: Record<string, string>) => string;
}

/** Every path in the app. Import these instead of writing path strings by hand. */
export const ROUTES = {
  HOME: '/',
  PRICING: '/pricing',
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  PROJECTS: '/projects',
  PROJECT: '/projects/:projectId',
  BILLING: '/settings/billing',
} as const;

export type AppPath = (typeof ROUTES)[keyof typeof ROUTES];

const page = (title: string, body = '') => `<section class="page"><h1>${title}</h1>${body}</section>`;

export const routeList: AppRouteConfig[] = [
  { path: ROUTES.HOME, label: 'Home', access: 'public', showInNav: true, render: () => page('Home') },
  { path: ROUTES.PRICING, label: 'Pricing', access: 'public', showInNav: true, render: () => page('Pricing') },
  { path: ROUTES.LOGIN, label: 'Sign in', access: 'public', showInNav: false, render: () => page('Sign in') },
  { path: ROUTES.DASHBOARD, label: 'Dashboard', access: 'protected', showInNav: true, render: () => page('Dashboard') },
  { path: ROUTES.PROJECTS, label: 'Projects', access: 'protected', showInNav: true, render: () => page('Projects') },
  {
    path: ROUTES.PROJECT,
    label: 'Project',
    access: 'protected',
    showInNav: false,
    render: ({ projectId }) => page('Project', `<p>Project id: ${encodeURIComponent(projectId)}</p>`),
  },
  { path: ROUTES.BILLING, label: 'Billing', access: 'role:admin', showInNav: true, render: () => page('Billing') },
];

/** Routes shown in navigation. Parameterised paths are skipped because they need a value. */
export const NAV_ROUTES = routeList.filter((route) => route.showInNav && !route.path.includes(':'));

/** Fills `:param` segments, e.g. buildPath(ROUTES.PROJECT, { projectId: '42' }). */
export function buildPath(path: AppPath, params: Record<string, string> = {}): string {
  return path.replace(/:(\w+)/g, (_, key: string) => encodeURIComponent(params[key] ?? ''));
}
