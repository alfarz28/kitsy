import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'tabs';

const tabs: ModuleDefinition = {
  slug,
  title: 'Tabs & Segmented Controls',
  summary: 'Underline tabs and pill segmented controls with arrow-key navigation and ARIA roles.',
  description:
    'Docs-style underline tabs and a pill segmented control sharing one implementation. Uses the WAI-ARIA tablist pattern: roving tabindex, ArrowLeft/ArrowRight/Home/End, aria-controls linking each tab to its panel, and focusable panels. The Next.js version stores the active tab in the URL.',
  category: 'components',
  tags: ['tabs', 'segmented control', 'tablist', 'keyboard', 'aria'],
  supportsViewportSwitch: true,
  controls: [
    {
      type: 'segmented',
      key: 'variant',
      label: 'Variant',
      defaultValue: 'underline',
      options: [
        { label: 'Underline', value: 'underline' },
        { label: 'Pill', value: 'pill' },
      ],
    },
    { type: 'boolean', key: 'fullWidth', label: 'Full width', defaultValue: false },
  ],
  snippets: [
    snippet(slug, 'react', { notes: 'Controlled (value + onValueChange) or uncontrolled (defaultValue).' }),
    snippet(slug, 'nextjs', { notes: 'Link-based tabs: the server renders the panel from searchParams.', order: ['components/url-tabs.tsx', 'app/settings/page.tsx'] }),
    snippet(slug, 'vue', { notes: 'Panels are named slots matching each item value: <template #billing>.' }),
    snippet(slug, 'angular', { notes: 'Render panels with @switch on the [(value)] model.' }),
    snippet(slug, 'html-css', { notes: 'Static markup; add the Plain JS tab for keyboard behavior.', order: ['tabs.html', 'tabs.css'] }),
    snippet(slug, 'js', { notes: 'Emits tabs:change and supports #panel-id deep links.' }),
  ],
  relatedSlugs: ['settings-profile-shell', 'navbar-templates'],
};

export default tabs;
