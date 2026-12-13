import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'route-component-guards';

const routeComponentGuards: ModuleDefinition = {
  slug,
  title: 'Route & Component Guards',
  summary: 'Declarative access requirements for routes and UI, with one checkAccess() shared by every router.',
  description:
    'Routes and components declare what they need (a permission, any of several, all of several, or a role), and a single framework-free checkAccess() decides. Unauthenticated users go to login with a callbackUrl, authenticated users without access go to /forbidden. Adapters for React Router, Next.js server components, Vue Router meta and Angular canMatch. UI guards are a convenience: always enforce on the server too.',
  category: 'rbac',
  tags: ['route guard', 'protected route', 'canMatch', 'beforeEach', 'authorization', 'ui gating'],
  supportsViewportSwitch: false,
  controls: [
    {
      type: 'segmented',
      key: 'mode',
      label: 'Denied UI',
      defaultValue: 'disable',
      options: [
        { label: 'Disable', value: 'disable' },
        { label: 'Hide', value: 'hide' },
      ],
    },
  ],
  snippets: [
    snippet(slug, 'ts', { notes: 'Imports Role/Action/Resource and can() from the Permission Engine rbac.ts.' }),
    snippet(slug, 'react', { dependencies: ['react-router-dom'], notes: 'RequireAccess wraps a layout route; Gate wraps any element.', order: ['guards.tsx', 'session.tsx'] }),
    snippet(slug, 'nextjs', {
      notes: 'Copy route-access.ts from the TS tab to lib/. getCurrentRole comes from the Permission Engine lib/rbac-server.ts.',
      order: ['app/billing/layout.tsx', 'app/billing/page.tsx', 'components/gate.tsx'],
    }),
    snippet(slug, 'vue', { dependencies: ['vue-router'], notes: 'Typed RouteMeta.access; the guard checks every matched record so children inherit.', order: ['router.ts', 'vGate.ts', 'session.ts'] }),
    snippet(slug, 'angular', { notes: 'canMatch keeps forbidden lazy bundles from loading.', order: ['access.guard.ts', 'gate.directive.ts', 'session.service.ts'] }),
  ],
  relatedSlugs: ['rbac-permission-engine', 'backend-rbac-middleware', 'empty-error-pages'],
};

export default routeComponentGuards;
