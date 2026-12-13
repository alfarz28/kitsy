import type { CodeFile } from '@/registry/types';
import { cls, cssFile, file, lines, routeListFile, sessionCore, setupHeader, STUB_SENTENCE, type Ctx } from './shared';

export function generateVue(ctx: Ctx): CodeFile[] {
  const { ts, o } = ctx;
  const e = ts ? 'ts' : 'js';
  const files: CodeFile[] = [setup(ctx), routeListFile(ctx, `src/router/routeList.${e}`), router(ctx), nav(ctx), app(ctx)];
  if (o.layoutShell) files.push(...layouts(ctx));
  if (o.authGuard) files.push(session(ctx));
  files.push(...ctx.components.map((r) => pageFile(ctx, r.component, r.label, r.path)));
  files.push(
    file(
      'src/pages/RouteNotFound.vue',
      'vue',
      lines(
        '<template>',
        `  <section class="${cls(ctx, 'page')}">`,
        `    <h1 class="${cls(ctx, 'title')}">Page not found</h1>`,
        `    <p class="${cls(ctx, 'muted')}">No route matches this address.</p>`,
        '  </section>',
        '</template>',
      ),
    ),
  );
  files.push(
    file(
      `src/main.${e}`,
      e,
      lines(
        `import { createApp } from 'vue';`,
        `import App from './App.vue';`,
        `import { router } from './router';`,
        `import './style.css';`,
        '',
        `createApp(App).use(router).mount('#app');`,
      ),
    ),
    cssFile(ctx, 'src/style.css'),
  );
  return files;
}

const scriptTag = (ctx: Ctx) => (ctx.ts ? '<script setup lang="ts">' : '<script setup>');

function setup(ctx: Ctx): CodeFile {
  const { ts, o, name } = ctx;
  const dirs = ['src/router', 'src/components', 'src/pages', o.layoutShell && 'src/layouts', o.authGuard && 'src/auth'].filter(Boolean).join(' ');
  return file(
    '01-setup.sh',
    'bash',
    lines(
      setupHeader(ctx, 'Vite + Vue 3 + Vue Router 4'),
      `npm create vite@latest ${name} -- --template ${ts ? 'vue-ts' : 'vue'}`,
      `cd ${name}`,
      'npm install',
      'npm install vue-router@4',
      o.tailwind && 'npm install -D tailwindcss @tailwindcss/vite',
      '',
      `mkdir -p ${dirs}`,
      'rm -f src/components/HelloWorld.vue',
      o.tailwind && '',
      o.tailwind && `cat > vite.config.${ts ? 'ts' : 'js'} <<'EOF'`,
      o.tailwind &&
        `import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [vue(), tailwindcss()],
});
EOF`,
      '',
      'echo "Copy the generated files into src/, then run: npm run dev"',
    ),
  );
}

function router(ctx: Ctx): CodeFile {
  const { ts, o } = ctx;
  const e = ts ? 'ts' : 'js';
  const vrImports = ['createRouter', 'createWebHistory', ts && 'type RouteRecordRaw', ts && 'type RouteRecordSingleView'].filter(Boolean).join(', ');
  const needsRoutesConst = o.authGuard && (ctx.loginExpr.startsWith('ROUTES') || ctx.homeExpr.startsWith('ROUTES'));
  const listImports = [
    'routeList',
    needsRoutesConst && 'ROUTES',
    ts && 'type AppRouteConfig',
    ts && 'type RouteLayout',
    ts && o.authGuard && 'type RouteAccess',
  ]
    .filter(Boolean)
    .join(', ');
  const pageMap = o.lazy
    ? ctx.components.map((r) => `  ${r.component}: () => import('../pages/${r.component}.vue'),`)
    : ctx.components.map((r) => `  ${r.component},`);

  return file(
    `src/router/index.${e}`,
    e,
    lines(
      `import { ${vrImports} } from 'vue-router';`,
      `import { ${listImports} } from './routeList';`,
      o.authGuard && `import { canAccess, session } from '../auth/session';`,
      ...(o.lazy ? [] : ctx.components.map((r) => `import ${r.component} from '../pages/${r.component}.vue';`)),
      '',
      ts &&
        lines(
          `declare module 'vue-router' {`,
          '  interface RouteMeta {',
          '    label?: string;',
          '    layout?: RouteLayout;',
          o.authGuard && '    access?: RouteAccess;',
          '  }',
          '}',
          '',
        ),
      ts ? `const pages: Record<string, RouteRecordSingleView['component']> = {` : 'const pages = {',
      ...pageMap,
      '};',
      '',
      ts ? 'function toRecord(route: AppRouteConfig): RouteRecordRaw {' : 'function toRecord(route) {',
      '  return {',
      '    path: route.path,',
      '    component: pages[route.component],',
      `    meta: { label: route.label, layout: route.layout${o.authGuard ? ', access: route.access' : ''} },`,
      '  };',
      '}',
      '',
      '/** Flat routes; App.vue picks the layout from meta.layout. */',
      'export const router = createRouter({',
      '  history: createWebHistory(),',
      '  routes: [',
      '    ...routeList.map(toRecord),',
      `    { path: '/:pathMatch(.*)*', component: () => import('../pages/RouteNotFound.vue') },`,
      '  ],',
      '});',
      o.authGuard &&
        lines(
          '',
          '/** Sends signed-out visitors to sign in and members away from admin routes. */',
          'router.beforeEach((to) => {',
          `  const access = to.meta.access ?? 'public';`,
          '  if (canAccess(access, session.user)) return true;',
          `  if (!session.user) return { path: ${ctx.loginExpr}, query: { from: to.fullPath } };`,
          `  return { path: ${ctx.homeExpr}, query: { denied: '1' } };`,
          '});',
        ),
    ),
  );
}

function nav(ctx: Ctx): CodeFile {
  const { ts, o } = ctx;
  return file(
    'src/components/NavFromRoutes.vue',
    'vue',
    lines(
      scriptTag(ctx),
      `import { computed } from 'vue';`,
      `import { RouterLink } from 'vue-router';`,
      `import { NAV_ROUTES${ts ? ', type RouteLayout' : ''} } from '../router/routeList';`,
      o.authGuard && `import { canAccess, session } from '../auth/session';`,
      '',
      ts
        ? `const props = withDefaults(defineProps<{ layout?: RouteLayout; orientation?: 'horizontal' | 'vertical' }>(), { orientation: 'horizontal' });`
        : `const props = defineProps({ layout: { type: String, default: undefined }, orientation: { type: String, default: 'horizontal' } });`,
      '',
      'const items = computed(() =>',
      o.authGuard
        ? '  NAV_ROUTES.filter((route) => (!props.layout || route.layout === props.layout) && canAccess(route.access, session.user)),'
        : '  NAV_ROUTES.filter((route) => !props.layout || route.layout === props.layout),',
      ');',
      '</script>',
      '',
      '<template>',
      `  <nav v-if="items.length" :aria-label="props.layout === 'app' ? 'App' : 'Main'">`,
      `    <ul :class="props.orientation === 'vertical' ? '${cls(ctx, 'navListVertical')}' : '${cls(ctx, 'navList')}'">`,
      '      <li v-for="route in items" :key="route.path">',
      `        <RouterLink :to="route.path" class="${cls(ctx, 'navLink')}" exact-active-class="${cls(ctx, 'activeOnly')}">`,
      '          {{ route.label }}',
      '        </RouterLink>',
      '      </li>',
      '    </ul>',
      '  </nav>',
      '</template>',
    ),
  );
}

function app(ctx: Ctx): CodeFile {
  const { o } = ctx;
  if (!o.layoutShell) {
    return file(
      'src/App.vue',
      'vue',
      lines(
        scriptTag(ctx),
        `import { RouterView } from 'vue-router';`,
        `import NavFromRoutes from './components/NavFromRoutes.vue';`,
        '</script>',
        '',
        '<template>',
        `  <header class="${cls(ctx, 'header')}">`,
        '    <NavFromRoutes />',
        '  </header>',
        '  <main>',
        '    <RouterView />',
        '  </main>',
        '</template>',
      ),
    );
  }
  return file(
    'src/App.vue',
    'vue',
    lines(
      scriptTag(ctx),
      `import { computed } from 'vue';`,
      `import { RouterView, useRoute } from 'vue-router';`,
      `import PublicLayout from './layouts/PublicLayout.vue';`,
      `import AppLayout from './layouts/AppLayout.vue';`,
      `import AuthLayout from './layouts/AuthLayout.vue';`,
      '',
      'const route = useRoute();',
      'const layouts = { public: PublicLayout, app: AppLayout, auth: AuthLayout };',
      `const layout = computed(() => layouts[route.meta.layout ?? 'public']);`,
      '</script>',
      '',
      '<template>',
      '  <component :is="layout">',
      '    <RouterView />',
      '  </component>',
      '</template>',
    ),
  );
}

function layouts(ctx: Ctx): CodeFile[] {
  const s = scriptTag(ctx);
  return [
    file(
      'src/layouts/PublicLayout.vue',
      'vue',
      lines(
        s,
        `import NavFromRoutes from '../components/NavFromRoutes.vue';`,
        '</script>',
        '',
        '<template>',
        `  <header class="${cls(ctx, 'header')}">`,
        `    <span class="${cls(ctx, 'brand')}">${ctx.name}</span>`,
        '    <NavFromRoutes layout="public" />',
        '  </header>',
        '  <main>',
        '    <slot />',
        '  </main>',
        '</template>',
      ),
    ),
    file(
      'src/layouts/AppLayout.vue',
      'vue',
      lines(
        s,
        `import NavFromRoutes from '../components/NavFromRoutes.vue';`,
        '</script>',
        '',
        '<template>',
        `  <div class="${cls(ctx, 'appShell')}">`,
        `    <aside class="${cls(ctx, 'sidebar')}">`,
        '      <NavFromRoutes layout="app" orientation="vertical" />',
        '    </aside>',
        '    <main>',
        '      <slot />',
        '    </main>',
        '  </div>',
        '</template>',
      ),
    ),
    file('src/layouts/AuthLayout.vue', 'vue', lines('<template>', `  <main class="${cls(ctx, 'authShell')}">`, '    <slot />', '  </main>', '</template>')),
  ];
}

function pageFile(ctx: Ctx, name: string, label: string, path: string): CodeFile {
  return file(
    `src/pages/${name}.vue`,
    'vue',
    lines(
      '<template>',
      `  <section class="${cls(ctx, 'page')}">`,
      `    <h1 class="${cls(ctx, 'title')}">${label}</h1>`,
      `    <p class="${cls(ctx, 'muted')}">Route <code>${path}</code>. ${STUB_SENTENCE}</p>`,
      '  </section>',
      '</template>',
    ),
  );
}

function session(ctx: Ctx): CodeFile {
  const { ts } = ctx;
  const core = sessionCore(ctx, '../router/routeList');
  return file(
    `src/auth/session.${ts ? 'ts' : 'js'}`,
    ts ? 'ts' : 'js',
    lines(
      `import { reactive } from 'vue';`,
      ts && `import type { RouteAccess } from '../router/routeList';`,
      '',
      core.types,
      '',
      core.storage,
      '',
      '/** Reactive, so nav links and guards update as soon as the user changes. */',
      ts ? 'export const session = reactive<{ user: SessionUser | null }>({ user: readStoredUser() });' : 'export const session = reactive({ user: readStoredUser() });',
      '',
      '/** Stores the user locally so the guards work right away. Call it after your real sign-in request succeeds. */',
      ts ? 'export function signIn(user: SessionUser): void {' : '/** @param {SessionUser} user */\nexport function signIn(user) {',
      '  session.user = user;',
      '  localStorage.setItem(STORAGE_KEY, JSON.stringify(user));',
      '}',
      '',
      ts ? 'export function signOut(): void {' : 'export function signOut() {',
      '  session.user = null;',
      '  localStorage.removeItem(STORAGE_KEY);',
      '}',
      '',
      core.canAccess,
    ),
  );
}
