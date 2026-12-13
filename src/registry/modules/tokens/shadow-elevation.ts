import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'shadow-elevation';

const shadowElevation: ModuleDefinition = {
  slug,
  title: 'Shadow & Elevation Scale',
  summary: 'Five calibrated elevation steps, with ring compensation so edges survive dark mode.',
  description:
    'An xs to xl elevation scale where each step has a job: inputs, cards, dropdowns, popovers, modals. Light mode uses layered ink shadows; dark mode swaps in a 1px light ring because soft shadows disappear on near-black surfaces.',
  category: 'tokens',
  tags: ['shadow', 'elevation', 'box-shadow', 'dark mode', 'tokens'],
  supportsViewportSwitch: true,
  controls: [
    {
      type: 'segmented',
      key: 'level',
      label: 'Elevation',
      defaultValue: 'md',
      options: ['xs', 'sm', 'md', 'lg', 'xl'].map((v) => ({ label: v, value: v })),
    },
    { type: 'boolean', key: 'hairline', label: 'Hairline border', defaultValue: false },
    {
      type: 'segmented',
      key: 'contrast',
      label: 'Canvas',
      defaultValue: 'subtle',
      options: [
        { label: 'Same as card', value: 'flat' },
        { label: 'Subtle', value: 'subtle' },
      ],
    },
  ],
  snippets: [
    snippet(slug, 'html-css', { notes: 'Import once globally; apply .surface plus one .elevation-* class.' }),
    snippet(slug, 'react', { notes: 'Arbitrary Tailwind values keep the scale self-contained; no theme config needed.', order: ['elevation.ts', 'Surface.tsx'] }),
    snippet(slug, 'vue', { notes: 'Polymorphic via the as prop: <Surface as="section" elevation="lg">.' }),
    snippet(slug, 'angular', { notes: 'Standalone; the bordered input accepts a bare attribute.' }),
  ],
  relatedSlugs: ['surface-glass-rings', 'cards'],
};

export default shadowElevation;
