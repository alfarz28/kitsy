import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'cards';

const cards: ModuleDefinition = {
  slug,
  title: 'Cards & Metric Containers',
  summary: 'Content card with hairline header and footer, a selectable radio card, and a KPI card.',
  description:
    'Three card patterns that cover most dashboards: a content card with header, body and footer separated by hairlines; a selectable card built on a real radio input so keyboard and screen readers work; and a metric card whose trend badge states direction in text, not just color.',
  category: 'components',
  tags: ['card', 'kpi', 'metric', 'dashboard', 'radio card'],
  supportsViewportSwitch: true,
  controls: [
    {
      type: 'segmented',
      key: 'variant',
      label: 'Variant',
      defaultValue: 'metric',
      options: [
        { label: 'Default', value: 'default' },
        { label: 'Metric', value: 'metric' },
        { label: 'Interactive', value: 'interactive' },
      ],
    },
    {
      type: 'segmented',
      key: 'density',
      label: 'Density',
      defaultValue: 'comfortable',
      options: [
        { label: 'Compact', value: 'compact' },
        { label: 'Comfortable', value: 'comfortable' },
      ],
    },
  ],
  snippets: [
    snippet(slug, 'react', { notes: 'Drop into src/components/ui/card.tsx. No dependencies beyond Tailwind.' }),
    snippet(slug, 'nextjs', { notes: 'Cards are Server Components; the page fetches metrics with ISR (revalidate: 60).', order: ['components/ui/card.tsx', 'app/dashboard/page.tsx'] }),
    snippet(slug, 'vue', { notes: 'Card exposes #action and #footer slots; the footer renders only when provided.' }),
    snippet(slug, 'angular', { notes: 'Content projection with [card-action] and [card-footer] selectors.' }),
    snippet(slug, 'html-css', { notes: ':has() styles the checked radio card; supported in all current browsers.', order: ['cards.html', 'cards.css'] }),
  ],
  relatedSlugs: ['shadow-elevation', 'badges-status-pills'],
};

export default cards;
