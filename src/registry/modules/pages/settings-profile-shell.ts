import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'settings-profile-shell';

const settingsProfileShell: ModuleDefinition = {
  slug,
  title: 'Settings & Profile Shell',
  summary: 'Settings layout with profile, security and a type-to-confirm danger zone.',
  description:
    'Section navigation that becomes a horizontal scroller on phones, a profile form that only enables Save when something changed, a 2FA switch and session sign-out, and an account deletion flow that requires typing the email and re-checks it on the server.',
  category: 'pages',
  tags: ['settings', 'profile', 'security', '2fa', 'danger zone', 'account deletion'],
  isTemplate: true,
  supportsViewportSwitch: true,
  controls: [
    {
      type: 'segmented',
      key: 'tab',
      label: 'Section',
      defaultValue: 'profile',
      options: [
        { label: 'Profile', value: 'profile' },
        { label: 'Security', value: 'security' },
        { label: 'Danger zone', value: 'danger-zone' },
      ],
    },
  ],
  snippets: [
    snippet(slug, 'react', { notes: 'Pass section state from your router; every mutation goes through the api prop.' }),
    snippet(slug, 'nextjs', {
      dependencies: ['zod'],
      notes: 'Nested routes under app/settings; requireUser and db come from your auth and ORM setup.',
      order: ['app/settings/layout.tsx', 'app/settings/settings-nav.tsx', 'app/settings/actions.ts', 'app/settings/profile/page.tsx', 'app/settings/profile/profile-form.tsx', 'app/settings/danger-zone/page.tsx', 'app/settings/danger-zone/delete-account-form.tsx'],
    }),
    snippet(slug, 'vue', { dependencies: ['vue-router'], notes: 'Active section lives in ?tab= so it survives reloads.' }),
    snippet(slug, 'angular', { notes: 'Section from queryParamMap via toSignal.' }),
    snippet(slug, 'html-css', { notes: 'The pattern attribute blocks submit until the email matches.', order: ['settings.html', 'settings.css'] }),
  ],
  relatedSlugs: ['tabs', 'modals-dialogs', 'sidebar-shell'],
};

export default settingsProfileShell;
