import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'dark-mode-manager';

const darkModeManager: ModuleDefinition = {
  slug,
  title: 'Dark Mode Manager',
  summary: 'Light, dark and system themes with no flash on load, live OS sync and cross-tab updates.',
  description:
    'The full theme pipeline: an inline head script that sets the class before first paint, a stored preference (not the resolved value) so System keeps following the OS, color-scheme for native controls, a storage listener so other tabs follow along, and transitions suppressed during the switch so the page does not shimmer.',
  category: 'utilities',
  tags: ['dark mode', 'theme', 'prefers-color-scheme', 'localStorage', 'fouc'],
  supportsViewportSwitch: false,
  controls: [
    {
      type: 'segmented',
      key: 'system',
      label: 'Simulated OS',
      defaultValue: 'light',
      options: [
        { label: 'OS light', value: 'light' },
        { label: 'OS dark', value: 'dark' },
      ],
    },
  ],
  snippets: [
    snippet(slug, 'html-css', { notes: 'The head script must stay inline and above the stylesheet.', order: ['index.html', 'theme.css'] }),
    snippet(slug, 'js', { notes: 'Wires every [data-theme-switch] radiogroup automatically.' }),
    snippet(slug, 'ts', { notes: 'Framework-free store that the React, Vue and Angular tabs build on.' }),
    snippet(slug, 'react', { notes: 'useSyncExternalStore over the TS store; keep the inline head script too.' }),
    snippet(slug, 'nextjs', { notes: 'suppressHydrationWarning on <html> is required with the pre-hydration script.', order: ['app/layout.tsx', 'components/theme-provider.tsx'] }),
    snippet(slug, 'vue', { notes: 'Module-level singleton shared through useTheme().', order: ['useTheme.ts', 'ThemeSwitch.vue'] }),
    snippet(slug, 'angular', { notes: 'Signals: preference, resolved, and an effect that applies the class.', order: ['theme.service.ts', 'theme-switch.component.ts'] }),
  ],
  relatedSlugs: ['surface-glass-rings', 'navbar-templates', 'button-styles'],
};

export default darkModeManager;
