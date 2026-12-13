import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'surface-glass-rings';

const surfaceGlassRings: ModuleDefinition = {
  slug,
  title: 'Color, Surface, Glass & Focus Rings',
  summary: 'Semantic surface variables, one frosted-glass utility, and WCAG 2.2 focus rings.',
  description:
    'Role-based CSS custom properties (--bg, --surface, --border, --text-muted) that flip with a .dark class, a backdrop-blur glass utility with a solid fallback, and a :focus-visible ring that only appears for keyboard focus and respects forced-colors mode.',
  category: 'tokens',
  tags: ['css variables', 'semantic colors', 'glassmorphism', 'focus-visible', 'accessibility'],
  supportsViewportSwitch: true,
  controls: [
    {
      type: 'segmented',
      key: 'surface',
      label: 'Surface preset',
      defaultValue: 'glass',
      options: [
        { label: 'Solid', value: 'solid' },
        { label: 'Subtle', value: 'subtle' },
        { label: 'Glass', value: 'glass' },
      ],
    },
    { type: 'boolean', key: 'focusDemo', label: 'Show focus ring', defaultValue: true },
  ],
  snippets: [
    snippet(slug, 'html-css', { notes: 'tokens.css is framework-free; link it before component styles.', order: ['tokens.css', 'index.html'] }),
    snippet(slug, 'react', { dependencies: ['tailwindcss'], installCmd: 'npm install tailwindcss @tailwindcss/vite', notes: 'Tailwind v4: @theme inline maps the variables to bg-surface, border-border, and so on.', order: ['globals.css', 'components/Surface.tsx'] }),
    snippet(slug, 'nextjs', { dependencies: ['tailwindcss'], installCmd: 'npm install tailwindcss @tailwindcss/postcss', notes: 'Import globals.css once in the root layout.', order: ['app/globals.css', 'app/layout.tsx', 'components/glass-header.tsx'] }),
    snippet(slug, 'vue', { notes: "Import assets/tokens.css in main.ts; the panel uses scoped styles over the shared tokens." }),
    snippet(slug, 'angular', { notes: 'Add src/styles.css to the styles array in angular.json.', order: ['surface-panel.component.ts', 'src/styles.css'] }),
  ],
  relatedSlugs: ['shadow-elevation', 'dark-mode-manager'],
};

export default surfaceGlassRings;
