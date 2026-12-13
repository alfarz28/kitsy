import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'typed-api-client';

const typedApiClient: ModuleDefinition = {
  slug,
  title: 'Typed API Client',
  summary: 'fetch wrapper with timeouts, cancellation, typed errors and a Result return instead of throws.',
  description:
    'One small client used everywhere: base URL and JSON handling, per-request timeouts with AbortSignal.timeout, cancellation that composes with your own signals, errors classified as http, network, timeout, aborted or parse, and a 401 hook for redirecting to sign in. Framework tabs show loading, error and retry wiring.',
  category: 'utilities',
  tags: ['fetch', 'api client', 'timeout', 'abort', 'error handling', 'typescript'],
  supportsViewportSwitch: false,
  controls: [
    {
      type: 'segmented',
      key: 'scenario',
      label: 'Server responds',
      defaultValue: '200',
      options: [
        { label: '200 OK', value: '200' },
        { label: '401', value: '401' },
        { label: '500', value: '500' },
        { label: 'Timeout', value: 'timeout' },
      ],
    },
  ],
  snippets: [
    snippet(slug, 'ts', { notes: 'Zero dependencies. Needs AbortSignal.any (Node 20.3+, all evergreen browsers).' }),
    snippet(slug, 'js', { notes: 'Same behavior in plain JavaScript.' }),
    snippet(slug, 'react', { notes: 'useApi cancels stale requests and keeps the last good data while refetching. Uses api-client.ts from the TS tab.', order: ['use-api.ts', 'projects-list.tsx'] }),
    snippet(slug, 'nextjs', { dependencies: ['server-only'], notes: 'Server-side client that forwards the session cookie; maps 401/404 to redirect/notFound.', order: ['lib/api.ts', 'app/projects/page.tsx'] }),
    snippet(slug, 'vue', { notes: 'Composable with watch-driven refetch and abort on scope dispose.' }),
    snippet(slug, 'angular', { notes: 'Functional interceptor plus a service exposing a Loadable state.', order: ['api.interceptor.ts', 'projects.service.ts'] }),
    snippet(slug, 'express', { dependencies: ['express'], notes: 'Server-to-server calls with upstream errors mapped to 504/404.' }),
  ],
  relatedSlugs: ['form-validation', 'backend-rbac-middleware', 'alerts-toasts'],
};

export default typedApiClient;
