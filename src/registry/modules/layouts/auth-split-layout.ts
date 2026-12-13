import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'auth-split-layout';

const authSplitLayout: ModuleDefinition = {
  slug,
  title: 'Auth Split Layout',
  summary: 'Two-column auth frame: form on the left, a product or quote panel on the right.',
  description:
    'A shared frame for sign in, sign up and password flows. The form column stays centered and capped at 24rem; the side panel hides below lg so the form is never pushed off-screen on phones. Ships with a product panel and a quote panel slot that is explicitly a placeholder until you have a real, attributable quote.',
  category: 'layouts',
  tags: ['auth', 'split layout', 'login', 'route group'],
  isTemplate: true,
  supportsViewportSwitch: true,
  controls: [
    {
      type: 'segmented',
      key: 'panel',
      label: 'Panel',
      defaultValue: 'product',
      options: [
        { label: 'Product', value: 'product' },
        { label: 'Quote slot', value: 'quote' },
      ],
    },
    {
      type: 'segmented',
      key: 'form',
      label: 'Form',
      defaultValue: 'login',
      options: [
        { label: 'Sign in', value: 'login' },
        { label: 'Sign up', value: 'signup' },
      ],
    },
  ],
  snippets: [
    snippet(slug, 'react', { notes: 'Layout plus an example ProductPanel and route.' }),
    snippet(slug, 'nextjs', { notes: 'An (auth) route group shares the layout without changing URLs.', order: ['app/(auth)/layout.tsx', 'app/(auth)/login/page.tsx'] }),
    snippet(slug, 'vue', { notes: 'Default slot for the form, #aside slot for the panel.' }),
    snippet(slug, 'angular', { notes: 'Project panel content with an [aside] attribute.' }),
    snippet(slug, 'html-css', { notes: 'Complete static page with a native form.', order: ['auth.html', 'auth.css'] }),
  ],
  relatedSlugs: ['login-page', 'register-page', 'forgot-reset-password'],
};

export default authSplitLayout;
