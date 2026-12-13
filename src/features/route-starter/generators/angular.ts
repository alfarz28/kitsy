import type { CodeFile } from '@/registry/types';
import { cls, cssFile, file, kebab, lines, routeListFile, setupHeader, STUB_SENTENCE, type Ctx } from './shared';

/** Angular is TypeScript-only, so this generator ignores the JS toggle. */
export function generateAngular(ctx: Ctx): CodeFile[] {
  const { o } = ctx;
  const files: CodeFile[] = [setup(ctx), routeListFile(ctx, 'src/app/route-list.ts'), routes(ctx), nav(ctx)];
  if (o.layoutShell) files.push(layouts(ctx));
  if (o.authGuard) files.push(sessionService(ctx), guard(ctx));
  files.push(...ctx.components.map((r) => pageFile(ctx, r.component, r.label, r.path)));
  files.push(
    file(
      'src/app/app.ts',
      'ts',
      lines(
        `import { Component } from '@angular/core';`,
        `import { RouterOutlet } from '@angular/router';`,
        !o.layoutShell && `import { NavFromRoutes } from './nav-from-routes';`,
        '',
        '@Component({',
        `  selector: 'app-root',`,
        o.layoutShell ? '  imports: [RouterOutlet],' : '  imports: [RouterOutlet, NavFromRoutes],',
        o.layoutShell
          ? `  template: '<router-outlet />',`
          : `  template: \`<header class="${cls(ctx, 'header')}"><app-nav-from-routes /></header>
    <main><router-outlet /></main>\`,`,
        '})',
        'export class App {}',
      ),
    ),
    file(
      'src/app/app.config.ts',
      'ts',
      lines(
        `import type { ApplicationConfig } from '@angular/core';`,
        `import { provideRouter, withComponentInputBinding } from '@angular/router';`,
        `import { routes } from './app.routes';`,
        '',
        'export const appConfig: ApplicationConfig = {',
        '  providers: [provideRouter(routes, withComponentInputBinding())],',
        '};',
      ),
    ),
    file(
      'src/main.ts',
      'ts',
      lines(
        `import { bootstrapApplication } from '@angular/platform-browser';`,
        `import { App } from './app/app';`,
        `import { appConfig } from './app/app.config';`,
        '',
        'bootstrapApplication(App, appConfig).catch((error) => console.error(error));',
      ),
    ),
    cssFile(ctx, 'src/styles.css'),
  );
  return files;
}

function setup(ctx: Ctx): CodeFile {
  const { o, name } = ctx;
  const dirs = ['src/app/pages', o.layoutShell && 'src/app/layouts', o.authGuard && 'src/app/auth'].filter(Boolean).join(' ');
  return file(
    '01-setup.sh',
    'bash',
    lines(
      setupHeader(ctx, 'Angular standalone + Router'),
      `npx -p @angular/cli@latest ng new ${name} --routing --style=css --ssr=false --skip-git --defaults`,
      `cd ${name}`,
      o.tailwind && 'npm install -D tailwindcss @tailwindcss/postcss postcss',
      o.tailwind && `cat > .postcssrc.json <<'EOF'`,
      o.tailwind && '{ "plugins": { "@tailwindcss/postcss": {} } }',
      o.tailwind && 'EOF',
      '',
      `mkdir -p ${dirs}`,
      '',
      'echo "Copy the generated files into src/, then run: npm start"',
    ),
  );
}

function routes(ctx: Ctx): CodeFile {
  const { o } = ctx;
  const pageMap = o.lazy
    ? ctx.components.map((r) => `  ${r.component}: () => import('./pages/${kebab(r.component)}').then((m) => m.${r.component}),`)
    : ctx.components.map((r) => `  ${r.component},`);
  return file(
    'src/app/app.routes.ts',
    'ts',
    lines(
      `import { Component${o.lazy ? '' : ', type Type'} } from '@angular/core';`,
      `import type { Route, Routes } from '@angular/router';`,
      `import { routeList, type AppRouteConfig${o.layoutShell ? ', type RouteLayout' : ''} } from './route-list';`,
      o.authGuard && `import { accessGuard } from './auth/access.guard';`,
      o.layoutShell && `import { AppLayout, AuthLayout, PublicLayout } from './layouts/layouts';`,
      ...(o.lazy ? [] : ctx.components.map((r) => `import { ${r.component} } from './pages/${kebab(r.component)}';`)),
      '',
      '@Component({',
      `  selector: 'app-route-not-found',`,
      `  template: \`<section class="${cls(ctx, 'page')}"><h1 class="${cls(ctx, 'title')}">Page not found</h1><p class="${cls(ctx, 'muted')}">No route matches this address.</p></section>\`,`,
      '})',
      'class RouteNotFound {}',
      '',
      o.lazy ? 'const pages: Record<string, NonNullable<Route[\'loadComponent\']>> = {' : 'const pages: Record<string, Type<unknown>> = {',
      ...pageMap,
      '};',
      '',
      'function toRoute(route: AppRouteConfig): Route {',
      '  const path = route.path.slice(1);',
      '  return {',
      '    path,',
      `    pathMatch: path === '' ? 'full' : 'prefix',`,
      '    title: route.label,',
      o.lazy ? '    loadComponent: pages[route.component],' : '    component: pages[route.component],',
      o.authGuard && '    canActivate: [accessGuard],',
      o.authGuard && '    data: { access: route.access },',
      '  };',
      '}',
      '',
      o.layoutShell
        ? lines(
            `const LAYOUT_ORDER: RouteLayout[] = ['public', 'app', 'auth'];`,
            'const layouts = { public: PublicLayout, app: AppLayout, auth: AuthLayout };',
            '',
            '/** One empty-path parent per layout. The router tries each in turn until a child matches. */',
            'export const routes: Routes = [',
            `  ...LAYOUT_ORDER.map((layout): Route => ({ path: '', component: layouts[layout], children: routeList.filter((r) => r.layout === layout).map(toRoute) })),`,
            `  { path: '**', component: RouteNotFound },`,
            '];',
          )
        : lines('export const routes: Routes = [', '  ...routeList.map(toRoute),', `  { path: '**', component: RouteNotFound },`, '];'),
    ),
  );
}

function nav(ctx: Ctx): CodeFile {
  const { o } = ctx;
  return file(
    'src/app/nav-from-routes.ts',
    'ts',
    lines(
      `import { Component, computed${o.authGuard ? ', inject' : ''}, input } from '@angular/core';`,
      `import { RouterLink, RouterLinkActive } from '@angular/router';`,
      `import { NAV_ROUTES, type RouteLayout } from './route-list';`,
      o.authGuard && `import { SessionService } from './auth/session.service';`,
      '',
      '/** Builds navigation from NAV_ROUTES, so adding a route to the list adds it here too. */',
      '@Component({',
      `  selector: 'app-nav-from-routes',`,
      '  imports: [RouterLink, RouterLinkActive],',
      '  template: `',
      '    @if (items().length) {',
      `      <nav [attr.aria-label]="layout() === 'app' ? 'App' : 'Main'">`,
      `        <ul [class]="orientation() === 'vertical' ? '${cls(ctx, 'navListVertical')}' : '${cls(ctx, 'navList')}'">`,
      '          @for (route of items(); track route.path) {',
      '            <li>',
      `              <a [routerLink]="route.path" class="${cls(ctx, 'navLink')}" routerLinkActive="${cls(ctx, 'activeOnly')}" [routerLinkActiveOptions]="{ exact: route.path === '/' }">{{ route.label }}</a>`,
      '            </li>',
      '          }',
      '        </ul>',
      '      </nav>',
      '    }',
      '  `,',
      '})',
      'export class NavFromRoutes {',
      '  readonly layout = input<RouteLayout>();',
      `  readonly orientation = input<'horizontal' | 'vertical'>('horizontal');`,
      o.authGuard && '  private readonly session = inject(SessionService);',
      '',
      '  readonly items = computed(() =>',
      '    NAV_ROUTES.filter((route) => {',
      '      const layout = this.layout();',
      o.authGuard
        ? '      return (!layout || route.layout === layout) && this.session.canAccess(route.access);'
        : '      return !layout || route.layout === layout;',
      '    }),',
      '  );',
      '}',
    ),
  );
}

function layouts(ctx: Ctx): CodeFile {
  return file(
    'src/app/layouts/layouts.ts',
    'ts',
    lines(
      `import { Component } from '@angular/core';`,
      `import { RouterOutlet } from '@angular/router';`,
      `import { NavFromRoutes } from '../nav-from-routes';`,
      '',
      '@Component({',
      `  selector: 'app-public-layout',`,
      '  imports: [RouterOutlet, NavFromRoutes],',
      '  template: `',
      `    <header class="${cls(ctx, 'header')}">`,
      `      <span class="${cls(ctx, 'brand')}">${ctx.name}</span>`,
      '      <app-nav-from-routes layout="public" />',
      '    </header>',
      '    <main><router-outlet /></main>',
      '  `,',
      '})',
      'export class PublicLayout {}',
      '',
      '@Component({',
      `  selector: 'app-app-layout',`,
      '  imports: [RouterOutlet, NavFromRoutes],',
      '  template: `',
      `    <div class="${cls(ctx, 'appShell')}">`,
      `      <aside class="${cls(ctx, 'sidebar')}"><app-nav-from-routes layout="app" orientation="vertical" /></aside>`,
      '      <main><router-outlet /></main>',
      '    </div>',
      '  `,',
      '})',
      'export class AppLayout {}',
      '',
      '@Component({',
      `  selector: 'app-auth-layout',`,
      '  imports: [RouterOutlet],',
      `  template: '<main class="${cls(ctx, 'authShell')}"><router-outlet /></main>',`,
      '})',
      'export class AuthLayout {}',
    ),
  );
}

function pageFile(ctx: Ctx, name: string, label: string, path: string): CodeFile {
  return file(
    `src/app/pages/${kebab(name)}.ts`,
    'ts',
    lines(
      `import { Component } from '@angular/core';`,
      '',
      '@Component({',
      `  selector: 'app-${kebab(name)}',`,
      '  template: `',
      `    <section class="${cls(ctx, 'page')}">`,
      `      <h1 class="${cls(ctx, 'title')}">${label}</h1>`,
      `      <p class="${cls(ctx, 'muted')}">Route <code>${path}</code>. ${STUB_SENTENCE}</p>`,
      '    </section>',
      '  `,',
      '})',
      `export class ${name} {}`,
    ),
  );
}

function sessionService(ctx: Ctx): CodeFile {
  return file(
    'src/app/auth/session.service.ts',
    'ts',
    lines(
      `import { Injectable, signal } from '@angular/core';`,
      `import type { RouteAccess } from '../route-list';`,
      '',
      'export interface SessionUser {',
      '  id: string;',
      '  name: string;',
      `  role: 'admin' | 'member';`,
      '}',
      '',
      `const STORAGE_KEY = '${ctx.name}:session';`,
      '',
      'function readStoredUser(): SessionUser | null {',
      '  try {',
      `    return JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as SessionUser | null;`,
      '  } catch {',
      '    return null;',
      '  }',
      '}',
      '',
      `@Injectable({ providedIn: 'root' })`,
      'export class SessionService {',
      '  readonly user = signal<SessionUser | null>(readStoredUser());',
      '',
      '  /** Stores the user locally so the guard works right away. Call it after your real sign-in request succeeds. */',
      '  signIn(user: SessionUser): void {',
      '    this.user.set(user);',
      '    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));',
      '  }',
      '',
      '  signOut(): void {',
      '    this.user.set(null);',
      '    localStorage.removeItem(STORAGE_KEY);',
      '  }',
      '',
      '  canAccess(access: RouteAccess): boolean {',
      `    if (access === 'public') return true;`,
      '    const user = this.user();',
      '    if (!user) return false;',
      `    return access === 'role:admin' ? user.role === 'admin' : true;`,
      '  }',
      '}',
    ),
  );
}

function guard(ctx: Ctx): CodeFile {
  const needsRoutes = ctx.loginExpr.startsWith('ROUTES') || ctx.homeExpr.startsWith('ROUTES');
  return file(
    'src/app/auth/access.guard.ts',
    'ts',
    lines(
      `import { inject } from '@angular/core';`,
      `import { Router, type CanActivateFn } from '@angular/router';`,
      `import { ${needsRoutes ? 'ROUTES, ' : ''}type RouteAccess } from '../route-list';`,
      `import { SessionService } from './session.service';`,
      '',
      '/** Sends signed-out visitors to sign in and members away from admin routes. */',
      'export const accessGuard: CanActivateFn = (route, state) => {',
      '  const session = inject(SessionService);',
      '  const router = inject(Router);',
      `  const access = (route.data['access'] ?? 'public') as RouteAccess;`,
      '  if (session.canAccess(access)) return true;',
      `  if (!session.user()) return router.createUrlTree([${ctx.loginExpr}], { queryParams: { from: state.url } });`,
      `  return router.createUrlTree([${ctx.homeExpr}], { queryParams: { denied: '1' } });`,
      '};',
    ),
  );
}
