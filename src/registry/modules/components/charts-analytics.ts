import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'charts-analytics';

const chartsAnalytics: ModuleDefinition = {
  slug,
  title: 'Charts & Analytics',
  summary: 'Area, bar, line and donut charts in plain SVG, themed by --chart-1..5, with tooltips, keyboard support and a data table.',
  description:
    'No chart library: a few small helpers (nice ticks, linear scale, monotone curves, donut arcs) and a chart card per framework. Colors come from five CSS variables, so charts follow light and dark mode. Hover or use the arrow keys for the tooltip, and a visually hidden table gives screen readers the same numbers. The HTML/CSS tab draws bars from a real <table> and a donut from one conic-gradient.',
  category: 'components',
  tags: ['charts', 'svg', 'analytics', 'dashboard', 'donut', 'area chart', 'bar chart'],
  featured: true,
  supportsViewportSwitch: true,
  controls: [
    {
      type: 'select',
      key: 'type',
      label: 'Chart type',
      defaultValue: 'area',
      options: [
        { label: 'Area', value: 'area' },
        { label: 'Bar', value: 'bar' },
        { label: 'Line', value: 'line' },
        { label: 'Donut', value: 'donut' },
      ],
    },
    {
      type: 'segmented',
      key: 'range',
      label: 'Range',
      defaultValue: '30d',
      options: [
        { label: '7d', value: '7d' },
        { label: '30d', value: '30d' },
        { label: '12m', value: '12m' },
      ],
    },
    { type: 'boolean', key: 'grid', label: 'Show grid', defaultValue: true },
    { type: 'boolean', key: 'legend', label: 'Show legend', defaultValue: true },
  ],
  snippets: [
    snippet(slug, 'react', { notes: 'chart-utils.ts is the same file as the Plain TS tab.', order: ['ChartCard.tsx', 'chart-utils.ts', 'chart.css', 'Dashboard.tsx'] }),
    snippet(slug, 'nextjs', {
      notes: 'The chart is a client component; fetch data in the Server Component and pass arrays down. Put chart-utils.ts (Plain TS tab) in lib/.',
      order: ['components/charts/analytics-chart.tsx', 'app/dashboard/page.tsx', 'components/charts/chart.css'],
    }),
    snippet(slug, 'vue', { notes: 'Copy chart-utils.ts from the Plain TS tab next to the component.', order: ['ChartCard.vue', 'chart.css'] }),
    snippet(slug, 'angular', { notes: 'Signal inputs and OnPush. Copy chart-utils.ts from the Plain TS tab next to the component.', order: ['chart-card.component.ts', 'chart.css'] }),
    snippet(slug, 'html-css', { notes: 'Zero JavaScript: bar heights come from --value on each table row.', order: ['index.html', 'charts.css'] }),
    snippet(slug, 'js', { notes: 'Scales, curves and arcs as plain functions; donutSvg() returns static markup.', order: ['chart-utils.js', 'donut.js'] }),
    snippet(slug, 'ts', { notes: 'The geometry every framework tab uses.', order: ['chart-utils.ts', 'donut.ts'] }),
  ],
  relatedSlugs: ['data-table', 'cards', 'dark-mode-manager'],
};

export default chartsAnalytics;
