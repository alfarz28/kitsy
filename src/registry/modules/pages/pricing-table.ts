import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'pricing-table';

const pricingTable: ModuleDefinition = {
  slug,
  title: 'Pricing Table',
  summary: 'Data-driven plan cards with a monthly/annual toggle, computed savings and an optional recommended tier.',
  description:
    'Plans live in one typed array, so prices, savings percentage and CTAs never drift between cards. The billing toggle is a proper radiogroup; in Next.js it is a pair of links on ?billing= so it works without JavaScript. Prices shown in the preview are placeholders to replace with your own.',
  category: 'pages',
  tags: ['pricing', 'plans', 'billing toggle', 'marketing'],
  isTemplate: true,
  supportsViewportSwitch: true,
  controls: [
    {
      type: 'segmented',
      key: 'billing',
      label: 'Billing',
      defaultValue: 'annual',
      options: [
        { label: 'Monthly', value: 'monthly' },
        { label: 'Annual', value: 'annual' },
      ],
    },
    { type: 'boolean', key: 'highlight', label: 'Highlight recommended', defaultValue: true },
  ],
  snippets: [
    snippet(slug, 'react', { dependencies: ['lucide-react'], notes: 'Edit plans.ts; the table renders whatever is there.', order: ['pricing-table.tsx', 'plans.ts'] }),
    snippet(slug, 'nextjs', { notes: 'Server component; billing is a search param, no client JS needed.', order: ['app/pricing/page.tsx', 'lib/plans.ts'] }),
    snippet(slug, 'vue', { notes: 'Pass :plans with the same shape as plans.ts in the React tab.' }),
    snippet(slug, 'angular', { notes: 'Uses @let (Angular 18.1+) and the currency pipe.' }),
    snippet(slug, 'html-css', { notes: 'Prices for each period live in data-price-* attributes.', order: ['pricing.html', 'pricing.css'] }),
    snippet(slug, 'js', { notes: 'Toggle, arrow-key support and ?billing= sync for pricing.html.' }),
  ],
  relatedSlugs: ['cards', 'tabs', 'register-page'],
};

export default pricingTable;
