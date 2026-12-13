import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'responsive-breakpoints';

const responsiveBreakpoints: ModuleDefinition = {
  slug,
  title: 'Responsive Breakpoints (CSS & SCSS)',
  summary: 'Six screen tiers (xs to 2xl) with columns, gutters and containers, as a Sass map with mixins, plain CSS, and hooks per framework.',
  description:
    'One screen breakdown used everywhere: xs below 640px, then sm 640, md 768, lg 1024, xl 1280 and 2xl 1536. The SCSS file has up/down/between/only mixins with non-overlapping bounds, hover and touch device mixins, container queries, a fluid() clamp helper, and 4/8/12 column grid and container mixins. The CSS file does the same with custom properties and @media/@container. Framework tabs add SSR-safe hooks for the rare cases where markup, not just styling, must change.',
  category: 'tokens',
  tags: ['breakpoints', 'responsive', 'scss', 'sass', 'media queries', 'container queries', 'clamp', 'grid'],
  featured: true,
  supportsViewportSwitch: true,
  controls: [
    {
      type: 'select',
      key: 'tier',
      label: 'Start at tier',
      defaultValue: 'lg',
      options: [
        { label: 'xs (< 640px)', value: 'xs' },
        { label: 'sm (640px+)', value: 'sm' },
        { label: 'md (768px+)', value: 'md' },
        { label: 'lg (1024px+)', value: 'lg' },
        { label: 'xl (1280px+)', value: 'xl' },
        { label: '2xl (1536px+)', value: '2xl' },
      ],
    },
    {
      type: 'segmented',
      key: 'approach',
      label: 'Query style',
      defaultValue: 'up',
      options: [
        { label: 'Mobile-first', value: 'up' },
        { label: 'Desktop-first', value: 'down' },
      ],
    },
  ],
  snippets: [
    snippet(slug, 'html-css', {
      notes: 'Use _breakpoints.scss with Sass (npm install -D sass), or breakpoints.css with no build step.',
      order: ['styles/_breakpoints.scss', 'styles/main.scss', 'styles/breakpoints.css'],
    }),
    snippet(slug, 'react', { notes: 'useSyncExternalStore with a server snapshot, so SSR and hydration agree.', order: ['useBreakpoint.ts', 'useMediaQuery.ts', 'breakpoints.ts', 'ResponsiveNav.tsx'] }),
    snippet(slug, 'nextjs', {
      notes: 'Client hooks plus Tailwind v4 @theme breakpoints that match the same tiers.',
      order: ['app/globals.css', 'hooks/use-breakpoint.ts', 'hooks/use-media-query.ts', 'lib/breakpoints.ts'],
    }),
    snippet(slug, 'vue', { notes: 'Starts at the SSR tier and switches after mount, so Nuxt hydration matches.', order: ['useBreakpoint.ts', 'breakpoints.ts'] }),
    snippet(slug, 'angular', { notes: 'toSignal over matchMedia; stays at xs during server rendering.', order: ['breakpoint.service.ts', 'breakpoints.ts', 'app-shell.component.ts'] }),
    snippet(slug, 'ts', { notes: 'The constant map and query helpers every other tab imports.' }),
  ],
  relatedSlugs: ['sidebar-shell', 'navbar-templates', 'charts-analytics'],
};

export default responsiveBreakpoints;
