import type { FrameworkSnippet, ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';
import { presetConfig } from '@/features/route-starter/presets';
import { generateStarterSnippet } from '@/features/route-starter/generators';

const slug = 'project-route-setup';

/**
 * Framework tabs come from the same generator as the Project & Route Starter studio
 * (SaaS preset, TypeScript), so this page and the studio always agree.
 */
const generated: FrameworkSnippet[] = (['react', 'nextjs', 'vue', 'angular'] as const).map((framework) => {
  const s = generateStarterSnippet(presetConfig('saas', { framework, typescript: true }));
  return { ...s, notes: `${s.notes} Generated from the SaaS Dashboard preset; open the Route Starter to edit routes.` };
});

const projectRouteSetup: ModuleDefinition = {
  slug,
  title: 'Project Setup & Route List',
  summary: 'One typed route list that drives the router, the access guard and the navigation, plus a setup script.',
  description:
    'Declare every route once (path, label, component, layout, access, showInNav) and derive the rest: ROUTES constants instead of string paths, a router grouped by layout, a guard that redirects signed-out visitors and blocks members from admin pages, and a nav that only lists links the viewer can open. The setup script creates the project and folders. Edit routes and options in the Route Starter studio.',
  category: 'utilities',
  tags: ['routing', 'route list', 'react router', 'app router', 'vue router', 'scaffold', 'setup'],
  featured: true,
  supportsViewportSwitch: false,
  controls: [
    {
      type: 'select',
      key: 'preset',
      label: 'Preset',
      defaultValue: 'saas',
      options: [
        { label: 'SaaS Dashboard', value: 'saas' },
        { label: 'Company / Marketing', value: 'marketing' },
        { label: 'Admin + RBAC Portal', value: 'admin' },
        { label: 'Minimal Blank', value: 'blank' },
      ],
    },
    {
      type: 'segmented',
      key: 'framework',
      label: 'Folder tree for',
      defaultValue: 'react',
      options: [
        { label: 'React', value: 'react' },
        { label: 'Next.js', value: 'nextjs' },
        { label: 'Vue', value: 'vue' },
        { label: 'Angular', value: 'angular' },
      ],
    },
  ],
  snippets: [
    ...generated,
    snippet(slug, 'ts', { notes: 'Framework-free: a History API router over the same route list shape.', order: ['routeList.ts', 'router.ts', 'main.ts'] }),
    snippet(slug, 'js', { notes: 'Same router in plain JavaScript with JSDoc types.', order: ['routeList.js', 'router.js', 'main.js'] }),
  ],
  relatedSlugs: ['route-component-guards', 'navbar-templates', 'sidebar-shell'],
};

export default projectRouteSetup;
