import type { DocPage } from '../types';

export const installation: DocPage = {
  slug: 'installation',
  path: 'installation',
  title: 'Installation & Routes',
  navLabel: 'Installation & Routes',
  lead: 'Start from your framework’s own project generator, then add Kitsy modules file by file. The Route Starter generates the router, layout shells and page stubs for the route list you give it.',
  blocks: [
    { type: 'h2', id: 'create-a-project', text: 'Create a project' },
    {
      type: 'code',
      tabs: [
        { label: 'React (Vite)', language: 'bash', code: 'npm create vite@latest my-app -- --template react-ts\ncd my-app\nnpm install react-router-dom' },
        { label: 'Next.js', language: 'bash', code: 'npx create-next-app@latest my-app --ts --app --tailwind\ncd my-app' },
        { label: 'Vue', language: 'bash', code: 'npm create vue@latest my-app\n# choose TypeScript and Vue Router\ncd my-app' },
        { label: 'Angular', language: 'bash', code: 'npx @angular/cli@latest new my-app --routing --style=css\ncd my-app' },
      ],
    },
    { type: 'h2', id: 'add-a-module', text: 'Add a module' },
    {
      type: 'steps',
      items: [
        { title: 'Open the module', text: 'Find it in [Components](/modules) or with Ctrl+K.' },
        { title: 'Pick your stack tab', text: 'Each tab lists its files in order. Run the install command shown above the code if there is one.' },
        { title: 'Copy the files', text: 'Keep the relative paths shown in the file list. Notes under the tabs say which shared files to copy from the Plain TS tab.' },
        { title: 'Adjust imports', text: 'Snippets import each other with relative paths or the `@/` alias. Point them at where you placed the files.' },
      ],
    },
    { type: 'h2', id: 'generate-routes', text: 'Generate routes' },
    {
      type: 'p',
      text: 'The [Route Starter](/studio/starter) takes a list of routes with an access level (`public`, `protected` or `role:admin`) and a layout (`public`, `app` or `auth`), and writes the router, guard, layouts and page stubs for your framework. Presets cover SaaS, marketing, admin and blank projects.',
    },
    { type: 'demo', demo: 'route-starter-link' },
    { type: 'h3', id: 'route-list-format', text: 'Route list format' },
    {
      type: 'code',
      tabs: [
        {
          label: 'routeList.ts',
          language: 'ts',
          code: "export const routes = [\n  { path: '/', label: 'Home', component: 'HomePage', layout: 'public', access: 'public', showInNav: true },\n  { path: '/login', label: 'Sign in', component: 'LoginPage', layout: 'auth', access: 'public', showInNav: false },\n  { path: '/dashboard', label: 'Dashboard', component: 'DashboardPage', layout: 'app', access: 'protected', showInNav: true },\n  { path: '/admin/users', label: 'Users', component: 'UsersPage', layout: 'app', access: 'role:admin', showInNav: true },\n];",
        },
      ],
    },
    { type: 'h2', id: 'project-structure', text: 'Suggested structure' },
    {
      type: 'code',
      tabs: [
        {
          label: 'src/',
          language: 'bash',
          code: 'src/\n  components/   # copied UI modules (buttons, cards, dialogs)\n  layouts/      # app shell, auth split, marketing\n  lib/          # plain TS helpers (rbac, breakpoints, google-oauth)\n  pages/        # route components from the starter\n  styles/       # tokens.css, _breakpoints.scss',
        },
      ],
    },
    {
      type: 'callout',
      tone: 'info',
      text: 'The `project-route-setup` module holds the same route list, router and entry point as plain JS and TS if you are not using a framework router.',
    },
  ],
};
