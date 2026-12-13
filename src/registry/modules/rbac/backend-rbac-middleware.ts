import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'backend-rbac-middleware';

const backendRbacMiddleware: ModuleDefinition = {
  slug,
  title: 'Backend RBAC Middleware',
  summary: 'Server-side enforcement: 401 vs 403, problem+json bodies, and guards that fail closed.',
  description:
    'Where authorization actually has to hold. Express middleware, a NestJS global guard with decorators, a Next.js route handler wrapper, and a Fetch-standard wrapper for edge runtimes. Unauthenticated requests get 401, authenticated but unauthorized get 403 with the missing permission named, and bodies follow RFC 9457 problem details.',
  category: 'rbac',
  tags: ['middleware', 'express', 'nestjs', 'guard', '401', '403', 'problem+json', 'api'],
  supportsViewportSwitch: false,
  controls: [
    { type: 'boolean', key: 'authenticated', label: 'Send session cookie', defaultValue: true },
  ],
  snippets: [
    snippet(slug, 'express', { dependencies: ['express'], installCmd: 'npm install express && npm install -D @types/express', notes: 'Run after your authentication middleware sets req.user.' }),
    snippet(slug, 'nestjs', { notes: 'Register PermissionsGuard as APP_GUARD after the auth guard.', order: ['permissions.guard.ts', 'permissions.decorator.ts', 'projects.controller.ts'] }),
    snippet(slug, 'nextjs', { dependencies: ['server-only'], notes: 'rbac.ts and rbac-server.ts come from the Permission Engine module.', order: ['lib/api-guard.ts', 'app/api/projects/[id]/route.ts'] }),
    snippet(slug, 'ts', { notes: 'Works anywhere Request/Response exist: Hono, Bun, Deno, Workers.' }),
    snippet(slug, 'js', { dependencies: ['express'], notes: 'Plain JS version for Express; pairs with the Permission Engine rbac.js.' }),
  ],
  relatedSlugs: ['rbac-permission-engine', 'rbac-database-schema', 'typed-api-client'],
};

export default backendRbacMiddleware;
