import type { CodeFile } from '@/registry/types';
import { cls, cssFile, file, lines, routeListFile, sessionCore, setupHeader, STUB_SENTENCE, type Ctx } from './shared';

export function generateReact(ctx: Ctx): CodeFile[] {
  const { ts, o } = ctx;
  const x = ts ? 'tsx' : 'jsx';
  const e = ts ? 'ts' : 'js';
  const files: CodeFile[] = [
    setup(ctx),
    routeListFile(ctx, `src/routes/routeList.${e}`),
    appRouter(ctx),
    nav(ctx),
  ];
  if (o.layoutShell) files.push(layouts(ctx));
  if (o.authGuard) files.push(session(ctx));
  if (o.lazy) files.push(...ctx.components.map((r) => file(`src/pages/${r.component}.${x}`, x, `export default ${stubComponent(ctx, r.component, r.label, r.path)}`)));
  else if (ctx.components.length) files.push(file(`src/pages/PageStubs.${x}`, x, ctx.components.map((r) => `export ${stubComponent(ctx, r.component, r.label, r.path)}`).join('\n\n')));
  files.push(
    file(
      `src/main.${x}`,
      x,
      lines(
        `import { StrictMode } from 'react';`,
        `import { createRoot } from 'react-dom/client';`,
        `import { AppRouter } from './routes/AppRouter';`,
        `import './index.css';`,
        '',
        `createRoot(document.getElementById('root')${ts ? '!' : ''}).render(`,
        '  <StrictMode>',
        '    <AppRouter />',
        '  </StrictMode>,',
        ');',
      ),
    ),
    cssFile(ctx, 'src/index.css'),
  );
  return files;
}

function stubComponent(ctx: Ctx, name: string, label: string, path: string): string {
  return lines(
    `function ${name}() {`,
    '  return (',
    `    <section className="${cls(ctx, 'page')}">`,
    `      <h1 className="${cls(ctx, 'title')}">${label}</h1>`,
    `      <p className="${cls(ctx, 'muted')}">`,
    `        Route <code>${path}</code>. ${STUB_SENTENCE}`,
    '      </p>',
    '    </section>',
    '  );',
    '}',
  );
}

function setup(ctx: Ctx): CodeFile {
  const { ts, o, name } = ctx;
  const dirs = ['src/routes', 'src/components', 'src/pages', o.layoutShell && 'src/layouts', o.authGuard && 'src/auth'].filter(Boolean).join(' ');
  return file(
    '01-setup.sh',
    'bash',
    lines(
      setupHeader(ctx, 'Vite + React Router v7'),
      `npm create vite@latest ${name} -- --template ${ts ? 'react-ts' : 'react'}`,
      `cd ${name}`,
      'npm install',
      'npm install react-router',
      o.tailwind && 'npm install -D tailwindcss @tailwindcss/vite',
      '',
      `mkdir -p ${dirs}`,
      `rm -f src/App.${ts ? 'tsx' : 'jsx'} src/App.css`,
      o.tailwind && '',
      o.tailwind && `cat > vite.config.${ts ? 'ts' : 'js'} <<'EOF'`,
      o.tailwind &&
        `import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
EOF`,
      '',
      'echo "Copy the generated files into src/, then run: npm run dev"',
    ),
  );
}

function appRouter(ctx: Ctx): CodeFile {
  const { ts, o } = ctx;
  const x = ts ? 'tsx' : 'jsx';
  const reactImports = [o.lazy && 'lazy', o.lazy && 'Suspense', ts && 'type ComponentType', ts && o.authGuard && 'type ReactNode'].filter(Boolean).join(', ');
  const routerImports = ['createBrowserRouter', o.authGuard && 'Navigate', !o.layoutShell && 'Outlet', 'RouterProvider', o.authGuard && 'useLocation', ts && 'type RouteObject']
    .filter(Boolean)
    .join(', ');
  const listImports = ['routeList', o.authGuard && ctx.loginExpr.startsWith('ROUTES') && 'ROUTES', ts && 'type AppRouteConfig', ts && o.layoutShell && 'type RouteLayout'].filter(Boolean).join(', ');

  const pageMap = o.lazy
    ? ctx.components.map((r) => `  ${r.component}: lazy(() => import('../pages/${r.component}')),`)
    : ctx.components.map((r) => `  ${r.component}: Pages.${r.component},`);

  const element = o.lazy
    ? `  const page = (
    <Suspense fallback={<p className="${cls(ctx, 'page')}">Loading...</p>}>
      <Page />
    </Suspense>
  );`
    : '  const page = <Page />;';

  return file(
    `src/routes/AppRouter.${x}`,
    x,
    lines(
      reactImports && `import { ${reactImports} } from 'react';`,
      `import { ${routerImports} } from 'react-router';`,
      `import { ${listImports} } from './routeList';`,
      o.layoutShell ? `import { AppLayout, AuthLayout, PublicLayout } from '../layouts/Layouts';` : `import { NavFromRoutes } from '../components/NavFromRoutes';`,
      o.authGuard && `import { canAccess, useSession } from '../auth/session';`,
      !o.lazy && ctx.components.length > 0 && `import * as Pages from '../pages/PageStubs';`,
      '',
      ts ? 'const pages: Record<string, ComponentType> = {' : 'const pages = {',
      ...pageMap,
      '};',
      '',
      o.layoutShell &&
        lines(
          ts ? 'const layouts: Record<RouteLayout, ComponentType> = {' : 'const layouts = {',
          '  public: PublicLayout,',
          '  app: AppLayout,',
          '  auth: AuthLayout,',
          '};',
          '',
        ),
      o.authGuard &&
        lines(
          `const LOGIN_PATH = ${ctx.loginExpr};`,
          '',
          '/** Sends signed-out visitors to sign in and blocks members from admin routes. */',
          ts
            ? 'function RequireAccess({ route, children }: { route: AppRouteConfig; children: ReactNode }) {'
            : 'function RequireAccess({ route, children }) {',
          '  const { user } = useSession();',
          '  const location = useLocation();',
          '  if (canAccess(route.access, user)) return children;',
          '  if (!user) return <Navigate to={LOGIN_PATH} replace state={{ from: location.pathname }} />;',
          '  return (',
          `    <p role="alert" className="${cls(ctx, 'alert')}">`,
          '      You do not have access to this page.',
          '    </p>',
          '  );',
          '}',
          '',
        ),
      !o.layoutShell &&
        lines(
          'function RootLayout() {',
          '  return (',
          '    <>',
          `      <header className="${cls(ctx, 'header')}">`,
          '        <NavFromRoutes />',
          '      </header>',
          '      <main>',
          '        <Outlet />',
          '      </main>',
          '    </>',
          '  );',
          '}',
          '',
        ),
      'function RouteNotFound() {',
      '  return (',
      `    <section className="${cls(ctx, 'page')}">`,
      `      <h1 className="${cls(ctx, 'title')}">Page not found</h1>`,
      `      <p className="${cls(ctx, 'muted')}">No route matches this address.</p>`,
      '    </section>',
      '  );',
      '}',
      '',
      ts ? 'function toRouteObject(route: AppRouteConfig): RouteObject {' : 'function toRouteObject(route) {',
      '  const Page = pages[route.component];',
      element,
      o.authGuard ? '  return { path: route.path, element: <RequireAccess route={route}>{page}</RequireAccess> };' : '  return { path: route.path, element: page };',
      '}',
      '',
      o.layoutShell
        ? lines(
            ts ? `const LAYOUT_ORDER: RouteLayout[] = ['public', 'app', 'auth'];` : `const LAYOUT_ORDER = ['public', 'app', 'auth'];`,
            '',
            '/** One pathless parent per layout, so each group of routes shares its shell. */',
            'export const router = createBrowserRouter([',
            '  ...LAYOUT_ORDER.map((layout) => {',
            '    const Layout = layouts[layout];',
            '    return { element: <Layout />, children: routeList.filter((route) => route.layout === layout).map(toRouteObject) };',
            '  }),',
            `  { path: '*', element: <RouteNotFound /> },`,
            ']);',
          )
        : lines(
            'export const router = createBrowserRouter([',
            `  { element: <RootLayout />, children: [...routeList.map(toRouteObject), { path: '*', element: <RouteNotFound /> }] },`,
            ']);',
          ),
      '',
      'export function AppRouter() {',
      '  return <RouterProvider router={router} />;',
      '}',
    ),
  );
}

function nav(ctx: Ctx): CodeFile {
  const { ts, o } = ctx;
  const x = ts ? 'tsx' : 'jsx';
  return file(
    `src/components/NavFromRoutes.${x}`,
    x,
    lines(
      `import { NavLink } from 'react-router';`,
      `import { NAV_ROUTES${ts ? ', type RouteLayout' : ''} } from '../routes/routeList';`,
      o.authGuard && `import { canAccess, useSession } from '../auth/session';`,
      '',
      ts &&
        `interface NavFromRoutesProps {
  /** Only show routes rendered inside this layout. Omit to show all of them. */
  layout?: RouteLayout;
  orientation?: 'horizontal' | 'vertical';
}
`,
      '/** Builds navigation from NAV_ROUTES, so adding a route to routeList adds it here too. */',
      ts
        ? `export function NavFromRoutes({ layout, orientation = 'horizontal' }: NavFromRoutesProps) {`
        : `export function NavFromRoutes({ layout, orientation = 'horizontal' }) {`,
      o.authGuard && '  const { user } = useSession();',
      o.authGuard
        ? '  const items = NAV_ROUTES.filter((route) => (!layout || route.layout === layout) && canAccess(route.access, user));'
        : '  const items = NAV_ROUTES.filter((route) => !layout || route.layout === layout);',
      '  if (items.length === 0) return null;',
      '',
      '  return (',
      `    <nav aria-label={layout === 'app' ? 'App' : 'Main'}>`,
      `      <ul className={orientation === 'vertical' ? '${cls(ctx, 'navListVertical')}' : '${cls(ctx, 'navList')}'}>`,
      '        {items.map((route) => (',
      '          <li key={route.path}>',
      `            <NavLink to={route.path} end={route.path === '/'} className={({ isActive }) => (isActive ? '${cls(ctx, 'navLinkActive')}' : '${cls(ctx, 'navLink')}')}>`,
      '              {route.label}',
      '            </NavLink>',
      '          </li>',
      '        ))}',
      '      </ul>',
      '    </nav>',
      '  );',
      '}',
    ),
  );
}

function layouts(ctx: Ctx): CodeFile {
  const x = ctx.ts ? 'tsx' : 'jsx';
  return file(
    `src/layouts/Layouts.${x}`,
    x,
    lines(
      `import { Outlet } from 'react-router';`,
      `import { NavFromRoutes } from '../components/NavFromRoutes';`,
      '',
      'export function PublicLayout() {',
      '  return (',
      '    <>',
      `      <header className="${cls(ctx, 'header')}">`,
      `        <span className="${cls(ctx, 'brand')}">${ctx.name}</span>`,
      '        <NavFromRoutes layout="public" />',
      '      </header>',
      '      <main>',
      '        <Outlet />',
      '      </main>',
      '    </>',
      '  );',
      '}',
      '',
      'export function AppLayout() {',
      '  return (',
      `    <div className="${cls(ctx, 'appShell')}">`,
      `      <aside className="${cls(ctx, 'sidebar')}">`,
      '        <NavFromRoutes layout="app" orientation="vertical" />',
      '      </aside>',
      '      <main>',
      '        <Outlet />',
      '      </main>',
      '    </div>',
      '  );',
      '}',
      '',
      'export function AuthLayout() {',
      '  return (',
      `    <main className="${cls(ctx, 'authShell')}">`,
      '      <Outlet />',
      '    </main>',
      '  );',
      '}',
    ),
  );
}

function session(ctx: Ctx): CodeFile {
  const { ts } = ctx;
  const core = sessionCore(ctx, '../routes/routeList');
  return file(
    `src/auth/session.${ts ? 'ts' : 'js'}`,
    ts ? 'ts' : 'js',
    lines(
      `import { useSyncExternalStore } from 'react';`,
      ts && `import type { RouteAccess } from '../routes/routeList';`,
      '',
      core.types,
      '',
      core.storage,
      '',
      'let currentUser = readStoredUser();',
      ts ? 'const listeners = new Set<() => void>();' : 'const listeners = new Set();',
      '',
      ts ? 'function subscribe(listener: () => void) {' : 'function subscribe(listener) {',
      '  listeners.add(listener);',
      '  return () => {',
      '    listeners.delete(listener);',
      '  };',
      '}',
      '',
      '/** Stores the user locally so the guards work right away. Call it after your real sign-in request succeeds. */',
      ts ? 'export function signIn(user: SessionUser): void {' : '/** @param {SessionUser} user */\nexport function signIn(user) {',
      '  currentUser = user;',
      '  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));',
      '  listeners.forEach((listener) => listener());',
      '}',
      '',
      ts ? 'export function signOut(): void {' : 'export function signOut() {',
      '  currentUser = null;',
      '  localStorage.removeItem(STORAGE_KEY);',
      '  listeners.forEach((listener) => listener());',
      '}',
      '',
      ts ? 'export function useSession(): { user: SessionUser | null } {' : 'export function useSession() {',
      '  const user = useSyncExternalStore(subscribe, () => currentUser, () => null);',
      '  return { user };',
      '}',
      '',
      core.canAccess,
    ),
  );
}
