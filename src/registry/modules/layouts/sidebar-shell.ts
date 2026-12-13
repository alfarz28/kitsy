import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'sidebar-shell';

const sidebarShell: ModuleDefinition = {
  slug,
  title: 'Sidebar App Shell',
  summary: 'Collapsible app sidebar with workspace switcher, persisted state and a mobile drawer.',
  description:
    'The frame most dashboards start from: a left sidebar that collapses to an icon rail (persisted in localStorage or a cookie for SSR), a workspace switcher, active-route highlighting, and an off-canvas drawer below md that closes on Escape, scrim click and navigation.',
  category: 'layouts',
  tags: ['sidebar', 'app shell', 'dashboard', 'drawer', 'workspace'],
  isTemplate: true,
  supportsViewportSwitch: true,
  controls: [
    { type: 'boolean', key: 'collapsed', label: 'Collapsed rail', defaultValue: false },
    { type: 'boolean', key: 'workspace', label: 'Workspace switcher', defaultValue: true },
  ],
  snippets: [
    snippet(slug, 'react', { dependencies: ['lucide-react'], notes: 'Pass currentPath from your router (useLocation().pathname).' }),
    snippet(slug, 'nextjs', { dependencies: ['lucide-react'], notes: 'Collapsed state lives in a cookie so the server renders the right width without a flash.', order: ['app/(app)/layout.tsx', 'components/app-sidebar.tsx'] }),
    snippet(slug, 'vue', { dependencies: ['vue-router'], notes: 'v-model:workspace-id keeps the switcher in sync with your store.' }),
    snippet(slug, 'angular', { notes: 'Two-way [(workspaceId)] via model(); collapse state persisted with an effect.' }),
    snippet(slug, 'html-css', { notes: 'Static shell; behavior lives in the Plain JS tab.', order: ['shell.html', 'shell.css'] }),
    snippet(slug, 'js', { notes: 'Toggles .is-collapsed and .is-open classes on [data-shell].' }),
  ],
  relatedSlugs: ['navbar-templates', 'settings-profile-shell', 'route-component-guards'],
};

export default sidebarShell;
