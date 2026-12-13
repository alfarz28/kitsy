export type StarterFramework = 'react' | 'nextjs' | 'vue' | 'angular';
export type RouteLayout = 'public' | 'app' | 'auth';
export type RouteAccess = 'public' | 'protected' | 'role:admin';

export interface StarterRoute {
  /** Stable editor key; never emitted into generated code. */
  id: string;
  path: string;
  label: string;
  component: string;
  layout: RouteLayout;
  access: RouteAccess;
  showInNav: boolean;
}

export interface StarterOptions {
  framework: StarterFramework;
  typescript: boolean;
  tailwind: boolean;
  authGuard: boolean;
  layoutShell: boolean;
  lazy: boolean;
}

export interface StarterConfig {
  projectName: string;
  options: StarterOptions;
  routes: StarterRoute[];
}

export const LAYOUTS: RouteLayout[] = ['public', 'app', 'auth'];
export const ACCESS_LEVELS: RouteAccess[] = ['public', 'protected', 'role:admin'];

export const FRAMEWORKS: { id: StarterFramework; label: string; description: string }[] = [
  { id: 'react', label: 'React', description: 'Vite + React Router v7' },
  { id: 'nextjs', label: 'Next.js', description: 'App Router, file-based routes' },
  { id: 'vue', label: 'Vue 3', description: 'Vite + Vue Router 4' },
  { id: 'angular', label: 'Angular', description: 'Standalone components + Router' },
];
