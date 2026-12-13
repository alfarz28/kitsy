import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'badges-status-pills';

const badgesStatusPills: ModuleDefinition = {
  slug,
  title: 'Badges & Status Pills',
  summary: 'Five tones in subtle, solid or outline style, a live dot, and a removable filter chip.',
  description:
    'Status badges for deployments, invoices and jobs. Neutral, info, success, warning and destructive tones each come in subtle, solid and outline styles. A pulsing dot marks live states (and stops under reduced motion), and the filter chip has a properly labelled remove button.',
  category: 'components',
  tags: ['badge', 'pill', 'status', 'chip', 'tag'],
  supportsViewportSwitch: true,
  controls: [
    {
      type: 'segmented',
      key: 'style',
      label: 'Style',
      defaultValue: 'subtle',
      options: [
        { label: 'Subtle', value: 'subtle' },
        { label: 'Solid', value: 'solid' },
        { label: 'Outline', value: 'outline' },
      ],
    },
    { type: 'boolean', key: 'dot', label: 'Dot indicator', defaultValue: true },
    {
      type: 'segmented',
      key: 'size',
      label: 'Size',
      defaultValue: 'md',
      options: [
        { label: 'SM', value: 'sm' },
        { label: 'MD', value: 'md' },
      ],
    },
  ],
  snippets: [
    snippet(slug, 'react', { dependencies: ['lucide-react'], notes: 'Badge and FilterChip in src/components/ui/badge.tsx.' }),
    snippet(slug, 'nextjs', { dependencies: ['lucide-react'], notes: 'Map domain states to tones once (deployment-status.tsx) and reuse.', order: ['components/ui/badge.tsx', 'components/deployment-status.tsx'] }),
    snippet(slug, 'vue', { notes: 'FilterChip emits remove; StatusBadge takes tone, variant, dot and live.' }),
    snippet(slug, 'angular', { notes: 'Boolean inputs accept bare attributes: <app-badge dot live>.' }),
    snippet(slug, 'html-css', { notes: 'Tones are CSS variables, so adding a tone is one rule.', order: ['badges.html', 'badges.css'] }),
  ],
  relatedSlugs: ['data-table', 'cards'],
};

export default badgesStatusPills;
