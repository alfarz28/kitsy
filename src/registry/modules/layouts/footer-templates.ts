import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'footer-templates';

const footerTemplates: ModuleDefinition = {
  slug,
  title: 'Footer Templates',
  summary: 'A one-line minimal footer and a grouped column footer with a live status indicator.',
  description:
    'Two footers sized to the content you actually have: a single row for apps and docs, and grouped link columns for marketing sites. The status indicator reads from your status provider and hides itself when no data is available, so the footer never claims an uptime it cannot show.',
  category: 'layouts',
  tags: ['footer', 'status', 'navigation', 'legal links'],
  isTemplate: true,
  supportsViewportSwitch: true,
  controls: [
    {
      type: 'segmented',
      key: 'preset',
      label: 'Preset',
      defaultValue: 'columns',
      options: [
        { label: 'Minimal', value: 'minimal' },
        { label: 'Columns', value: 'columns' },
      ],
    },
    { type: 'boolean', key: 'status', label: 'Status indicator', defaultValue: true },
  ],
  snippets: [
    snippet(slug, 'react', { notes: 'Pass groups and status as props; the indicator hides when status is undefined.' }),
    snippet(slug, 'nextjs', { notes: 'Async server component; set STATUS_JSON_URL to a Statuspage-style summary endpoint.' }),
    snippet(slug, 'vue', { dependencies: ['vue-router'] }),
    snippet(slug, 'angular', { notes: 'Signal inputs for variant, groups and status.' }),
    snippet(slug, 'html-css', { notes: 'Both variants; set data-status on .footer-status.', order: ['footer.html', 'footer.css'] }),
  ],
  relatedSlugs: ['navbar-templates', 'empty-error-pages'],
};

export default footerTemplates;
