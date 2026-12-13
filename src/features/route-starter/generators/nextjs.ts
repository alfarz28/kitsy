import type { CodeFile } from '@/registry/types';
import type { RouteLayout } from '../types';
import { hasParams, type PreparedRoute } from '../routes';
import { cls, cssFile, file, lines, routeListFile, setupHeader, STUB_SENTENCE, type Ctx } from './shared';

/** `/projects/:projectId` becomes `projects/[projectId]`. */
function segmentPath(path: string): string {
  return path
    .slice(1)
    .split('/')
    .filter(Boolean)
    .map((s) => (s.startsWith(':') ? `[${s.slice(1)}]` : s))
    .join('/');
}

function appDir(ctx: Ctx, route: PreparedRoute): string {
  const group = ctx.o.layoutShell ? `(${route.layout})` : '';
  return ['src/app', group, segmentPath(route.path)].filter(Boolean).join('/');
}

const LAYOUT_NAME: Record<RouteLayout, string> = { public: 'PublicLayout', app: 'AppGroupLayout', auth: 'AuthGroupLayout' };

export function generateNext(ctx: Ctx): CodeFile[] {
  const { ts, o } = ctx;
  const x = ts ? 'tsx' : 'jsx';
  const e = ts ? 'ts' : 'js';
  const files: CodeFile[] = [setup(ctx), routeListFile(ctx, `src/routes/routeList.${e}`), nav(ctx), rootLayout(ctx)];
  if (o.layoutShell) files.push(...ctx.layouts.map((l) => groupLayout(ctx, l)));
  files.push(...ctx.routes.map((r) => page(ctx, r)));
  files.push(
    file(
      `src/app/not-found.${x}`,
      x,
      lines(
        'export default function NotFound() {',
        '  return (',
        `    <section className="${cls(ctx, 'page')}">`,
        `      <h1 className="${cls(ctx, 'title')}">Page not found</h1>`,
        `      <p className="${cls(ctx, 'muted')}">No route matches this address.</p>`,
        '    </section>',
        '  );',
        '}',
      ),
    ),
  );
  if (o.authGuard) files.push(proxy(ctx));
  files.push(cssFile(ctx, 'src/app/globals.css'));
  return files;
}

function setup(ctx: Ctx): CodeFile {
  const { ts, o, name } = ctx;
  return file(
    '01-setup.sh',
    'bash',
    lines(
      setupHeader(ctx, 'Next.js App Router'),
      `npx create-next-app@latest ${name} --${ts ? 'ts' : 'js'} --app --src-dir --eslint --use-npm --import-alias "@/*" --${o.tailwind ? 'tailwind' : 'no-tailwind'}`,
      `cd ${name}`,
      '',
      `mkdir -p src/routes src/components`,
      `rm -f src/app/page.${ts ? 'tsx' : 'jsx'}`,
      '',
      'echo "Copy the generated files into src/, then run: npm run dev"',
    ),
  );
}

function rootLayout(ctx: Ctx): CodeFile {
  const { ts, o } = ctx;
  const x = ts ? 'tsx' : 'jsx';
  return file(
    `src/app/layout.${x}`,
    x,
    lines(
      ts && `import type { Metadata } from 'next';`,
      ts && `import type { ReactNode } from 'react';`,
      !o.layoutShell && `import { NavFromRoutes } from '@/components/NavFromRoutes';`,
      `import './globals.css';`,
      '',
      ts ? `export const metadata: Metadata = { title: '${ctx.name}' };` : `export const metadata = { title: '${ctx.name}' };`,
      '',
      ts ? 'export default function RootLayout({ children }: { children: ReactNode }) {' : 'export default function RootLayout({ children }) {',
      '  return (',
      '    <html lang="en">',
      '      <body>',
      !o.layoutShell && `        <header className="${cls(ctx, 'header')}">`,
      !o.layoutShell && '          <NavFromRoutes />',
      !o.layoutShell && '        </header>',
      o.layoutShell ? '        {children}' : '        <main>{children}</main>',
      '      </body>',
      '    </html>',
      '  );',
      '}',
    ),
  );
}

function groupLayout(ctx: Ctx, layout: RouteLayout): CodeFile {
  const { ts, o } = ctx;
  const x = ts ? 'tsx' : 'jsx';
  const needsRole = o.authGuard && layout !== 'auth';
  const signature = ts ? `({ children }: { children: ReactNode })` : '({ children })';
  const body =
    layout === 'auth'
      ? lines('  return (', `    <main className="${cls(ctx, 'authShell')}">{children}</main>`, '  );')
      : layout === 'app'
        ? lines(
            '  return (',
            `    <div className="${cls(ctx, 'appShell')}">`,
            `      <aside className="${cls(ctx, 'sidebar')}">`,
            `        <NavFromRoutes layout="app" orientation="vertical"${needsRole ? ' role={role}' : ''} />`,
            '      </aside>',
            '      <main>{children}</main>',
            '    </div>',
            '  );',
          )
        : lines(
            '  return (',
            '    <>',
            `      <header className="${cls(ctx, 'header')}">`,
            `        <span className="${cls(ctx, 'brand')}">${ctx.name}</span>`,
            `        <NavFromRoutes layout="public"${needsRole ? ' role={role}' : ''} />`,
            '      </header>',
            '      <main>{children}</main>',
            '    </>',
            '  );',
          );
  return file(
    `src/app/(${layout})/layout.${x}`,
    x,
    lines(
      ts && `import type { ReactNode } from 'react';`,
      needsRole && `import { cookies } from 'next/headers';`,
      layout !== 'auth' && `import { NavFromRoutes } from '@/components/NavFromRoutes';`,
      '',
      `export default ${needsRole ? 'async ' : ''}function ${LAYOUT_NAME[layout]}${signature} {`,
      needsRole && `  const role = (await cookies()).get('session_role')?.value;`,
      body,
      '}',
    ),
  );
}

function page(ctx: Ctx, route: PreparedRoute): CodeFile {
  const { ts } = ctx;
  const x = ts ? 'tsx' : 'jsx';
  const params = route.path.split('/').filter((s) => s.startsWith(':')).map((s) => s.slice(1));
  const paramsType = `{ params: Promise<{ ${params.map((p) => `${p}: string`).join('; ')} }> }`;
  const signature = !hasParams(route.path) ? '()' : ts ? `({ params }: ${paramsType})` : '({ params })';
  return file(
    `${appDir(ctx, route)}/page.${x}`,
    x,
    lines(
      `export default ${params.length ? 'async ' : ''}function ${route.component}${signature} {`,
      params.length > 0 && `  const { ${params.join(', ')} } = await params;`,
      '  return (',
      `    <section className="${cls(ctx, 'page')}">`,
      `      <h1 className="${cls(ctx, 'title')}">${route.label}</h1>`,
      `      <p className="${cls(ctx, 'muted')}">`,
      `        Route <code>${route.path}</code>. ${STUB_SENTENCE}`,
      '      </p>',
      ...params.map((p) => `      <p className="${cls(ctx, 'muted')}">${p}: {${p}}</p>`),
      '    </section>',
      '  );',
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
      `'use client';`,
      '',
      `import Link from 'next/link';`,
      `import { usePathname } from 'next/navigation';`,
      `import { NAV_ROUTES${ts ? ', type RouteLayout' : ''} } from '@/routes/routeList';`,
      '',
      ts &&
        lines(
          'interface NavFromRoutesProps {',
          '  /** Only show routes rendered inside this layout. Omit to show all of them. */',
          '  layout?: RouteLayout;',
          `  orientation?: 'horizontal' | 'vertical';`,
          o.authGuard && '  /** Role read from the session cookie on the server; hides links the proxy would refuse. */',
          o.authGuard && '  role?: string;',
          '}',
          '',
        ),
      ts
        ? `export function NavFromRoutes({ layout, orientation = 'horizontal'${o.authGuard ? ', role' : ''} }: NavFromRoutesProps) {`
        : `export function NavFromRoutes({ layout, orientation = 'horizontal'${o.authGuard ? ', role' : ''} }) {`,
      '  const pathname = usePathname();',
      o.authGuard
        ? lines(
            '  const items = NAV_ROUTES.filter((route) => {',
            '    if (layout && route.layout !== layout) return false;',
            `    if (route.access === 'public') return true;`,
            `    return route.access === 'role:admin' ? role === 'admin' : Boolean(role);`,
            '  });',
          )
        : '  const items = NAV_ROUTES.filter((route) => !layout || route.layout === layout);',
      '  if (items.length === 0) return null;',
      '',
      '  return (',
      `    <nav aria-label={layout === 'app' ? 'App' : 'Main'}>`,
      `      <ul className={orientation === 'vertical' ? '${cls(ctx, 'navListVertical')}' : '${cls(ctx, 'navList')}'}>`,
      '        {items.map((route) => {',
      '          const active = pathname === route.path;',
      '          return (',
      '            <li key={route.path}>',
      `              <Link href={route.path} aria-current={active ? 'page' : undefined} className={active ? '${cls(ctx, 'navLinkActive')}' : '${cls(ctx, 'navLink')}'}>`,
      '                {route.label}',
      '              </Link>',
      '            </li>',
      '          );',
      '        })}',
      '      </ul>',
      '    </nav>',
      '  );',
      '}',
    ),
  );
}

function proxy(ctx: Ctx): CodeFile {
  const { ts } = ctx;
  const e = ts ? 'ts' : 'js';
  return file(
    `src/proxy.${e}`,
    e,
    lines(
      ts ? `import { NextResponse, type NextRequest } from 'next/server';` : `import { NextResponse } from 'next/server';`,
      `import { ${ctx.loginExpr.startsWith('ROUTES') ? 'routeList, ROUTES' : 'routeList'} } from './routes/routeList';`,
      '',
      `const LOGIN_PATH = ${ctx.loginExpr};`,
      '',
      ts ? 'function matchRoute(pathname: string) {' : '/** @param {string} pathname */\nfunction matchRoute(pathname) {',
      `  return routeList.find((route) => new RegExp(\`^\${route.path.replace(/:\\w+/g, '[^/]+')}/?$\`).test(pathname));`,
      '}',
      '',
      '/**',
      ' * Runs before every page request. Set the `session_role` cookie (admin or member)',
      ' * when your sign-in succeeds; protected routes then pass, others redirect.',
      ' */',
      ts ? 'export function proxy(request: NextRequest) {' : '/** @param {import(\'next/server\').NextRequest} request */\nexport function proxy(request) {',
      '  const route = matchRoute(request.nextUrl.pathname);',
      `  if (!route || route.access === 'public') return NextResponse.next();`,
      '',
      `  const role = request.cookies.get('session_role')?.value;`,
      '  if (!role) {',
      '    const url = new URL(LOGIN_PATH, request.url);',
      `    url.searchParams.set('from', request.nextUrl.pathname);`,
      '    return NextResponse.redirect(url);',
      '  }',
      `  if (route.access === 'role:admin' && role !== 'admin') {`,
      `    return new NextResponse('You do not have access to this page.', { status: 403 });`,
      '  }',
      '  return NextResponse.next();',
      '}',
      '',
      'export const config = {',
      `  matcher: ['/((?!_next/|api/|favicon.ico).*)'],`,
      '};',
    ),
  );
}
