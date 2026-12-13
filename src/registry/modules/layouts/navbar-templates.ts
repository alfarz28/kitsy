import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'navbar-templates';

const navbarTemplates: ModuleDefinition = {
  slug,
  title: 'Navbar Templates',
  summary: 'Marketing, docs and app headers with mobile menus, search triggers and user menus.',
  description:
    'Three header archetypes: a marketing header with a primary CTA and a mobile disclosure menu, a docs header with a version badge and a Ctrl/Cmd+K search trigger, and an app header with breadcrumbs, a notification bell and a user menu that closes on Escape and outside click.',
  category: 'layouts',
  tags: ['navbar', 'header', 'navigation', 'mobile menu', 'breadcrumbs'],
  isTemplate: true,
  supportsViewportSwitch: true,
  controls: [
    {
      type: 'segmented',
      key: 'preset',
      label: 'Preset',
      defaultValue: 'saas',
      options: [
        { label: 'Marketing', value: 'saas' },
        { label: 'Docs', value: 'docs' },
        { label: 'Dashboard', value: 'dashboard' },
      ],
    },
    { type: 'boolean', key: 'sticky', label: 'Sticky + blur', defaultValue: true },
  ],
  snippets: [
    snippet(slug, 'react', { dependencies: ['lucide-react'], notes: 'Three standalone headers. Pick one per surface.', order: ['navbar-saas.tsx', 'navbar-docs.tsx', 'navbar-dashboard.tsx'] }),
    snippet(slug, 'nextjs', { dependencies: ['lucide-react'], notes: 'Active link state comes from usePathname; the menu closes on navigation.', order: ['components/site-header.tsx', 'app/layout.tsx'] }),
    snippet(slug, 'vue', { dependencies: ['vue-router'], notes: 'RouterLink active-class drives the current link style.' }),
    snippet(slug, 'angular', { notes: 'Standalone component using routerLinkActive and signals.' }),
    snippet(slug, 'html-css', { notes: 'Static header. Pair with the Plain JS tab for the mobile menu.', order: ['navbar.html', 'navbar.css'] }),
    snippet(slug, 'js', { notes: 'Works with the markup from the HTML/CSS tab.' }),
  ],
  relatedSlugs: ['sidebar-shell', 'footer-templates', 'dark-mode-manager'],
};

export default navbarTemplates;
