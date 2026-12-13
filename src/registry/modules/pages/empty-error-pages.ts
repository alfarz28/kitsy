import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'empty-error-pages';

const emptyErrorPages: ModuleDefinition = {
  slug,
  title: 'Empty & Error Pages',
  summary: 'Empty state, 404, 403 and 500 screens that tell people what happened and what to do next.',
  description:
    'The states every data view needs. Each one names the situation plainly and offers the next action: create the first item, go back, request access, or retry with a request ID support can trace. The Next.js version maps them to not-found.tsx, error.tsx and forbidden.tsx.',
  category: 'pages',
  tags: ['empty state', '404', '403', '500', 'error boundary'],
  isTemplate: true,
  supportsViewportSwitch: true,
  controls: [
    {
      type: 'segmented',
      key: 'state',
      label: 'State',
      defaultValue: 'empty',
      options: [
        { label: 'Empty', value: 'empty' },
        { label: '404', value: '404' },
        { label: '403', value: '403' },
        { label: '500', value: '500' },
      ],
    },
  ],
  snippets: [
    snippet(slug, 'react', { notes: 'EmptyState for views, ErrorPage for routes and error boundaries.' }),
    snippet(slug, 'nextjs', {
      notes: 'forbidden.tsx needs experimental.authInterrupts in next.config.ts.',
      order: ['app/not-found.tsx', 'app/error.tsx', 'app/forbidden.tsx', 'components/empty-state.tsx'],
    }),
    snippet(slug, 'vue', { dependencies: ['vue-router'], notes: 'One component; kind switches between the four states.' }),
    snippet(slug, 'angular', { notes: 'Includes route wiring for /forbidden and the ** fallback.' }),
    snippet(slug, 'html-css', { notes: 'Static 404 page plus an empty state block.', order: ['404.html', 'status.css'] }),
  ],
  relatedSlugs: ['data-table', 'route-component-guards', 'alerts-toasts'],
};

export default emptyErrorPages;
