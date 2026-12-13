import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'button-styles';

const buttonStyles: ModuleDefinition = {
  slug,
  title: 'Button System',
  summary: 'Five variants, four sizes, loading and icon states with one consistent focus ring.',
  description:
    'A single button primitive with primary, secondary, outline, ghost and destructive variants; sm, md, lg and icon sizes; a loading spinner that also disables the control; and leading or trailing icon slots. Every variant shares the same focus-visible ring so keyboard users get one predictable cue.',
  category: 'tokens',
  tags: ['button', 'variants', 'loading', 'icon button', 'design tokens'],
  featured: true,
  supportsViewportSwitch: true,
  controls: [
    {
      type: 'select',
      key: 'variant',
      label: 'Variant',
      defaultValue: 'primary',
      options: [
        { label: 'Primary', value: 'primary' },
        { label: 'Secondary', value: 'secondary' },
        { label: 'Outline', value: 'outline' },
        { label: 'Ghost', value: 'ghost' },
        { label: 'Destructive', value: 'destructive' },
      ],
    },
    {
      type: 'segmented',
      key: 'size',
      label: 'Size',
      defaultValue: 'md',
      options: [
        { label: 'SM', value: 'sm' },
        { label: 'MD', value: 'md' },
        { label: 'LG', value: 'lg' },
        { label: 'Icon', value: 'icon' },
      ],
    },
    {
      type: 'segmented',
      key: 'icon',
      label: 'Icon placement',
      defaultValue: 'leading',
      options: [
        { label: 'None', value: 'none' },
        { label: 'Leading', value: 'leading' },
        { label: 'Trailing', value: 'trailing' },
      ],
    },
    { type: 'boolean', key: 'loading', label: 'Loading', defaultValue: false },
    { type: 'boolean', key: 'disabled', label: 'Disabled', defaultValue: false },
  ],
  snippets: [
    snippet(slug, 'react', { dependencies: ['clsx', 'tailwind-merge', 'lucide-react'], notes: 'Drop into src/components/ui/button.tsx; lib/utils.ts holds the cn() helper.', order: ['components/ui/button.tsx'] }),
    snippet(slug, 'nextjs', {
      dependencies: ['clsx', 'tailwind-merge', 'lucide-react'],
      notes: 'button.tsx stays a Server Component; only SubmitButton opts into the client for useFormStatus.',
      order: ['components/ui/button.tsx', 'components/ui/submit-button.tsx', 'app/settings/page.tsx'],
    }),
    snippet(slug, 'vue', { notes: 'Use named slots #leading and #trailing for icons.' }),
    snippet(slug, 'angular', { notes: 'Attribute selector keeps native <button> semantics: <button appButton variant="outline">.' }),
    snippet(slug, 'html-css', { notes: 'Toggle .dark on <html> to switch the token set.', order: ['button.css', 'index.html'] }),
  ],
  relatedSlugs: ['surface-glass-rings', 'shadow-elevation'],
};

export default buttonStyles;
