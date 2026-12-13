import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'login-page';

const loginPage: ModuleDefinition = {
  slug,
  title: 'Login Page',
  summary: 'Email and password sign in with optional OAuth, field validation and a server error state.',
  description:
    'A complete sign in screen: OAuth buttons that can be switched off, inline field errors linked with aria-describedby, a form-level alert for credential failures that never reveals whether the account exists, a pending state, and a safe callbackUrl redirect in the Next.js version.',
  category: 'pages',
  tags: ['login', 'sign in', 'auth', 'oauth', 'server actions', 'form'],
  isTemplate: true,
  supportsViewportSwitch: true,
  controls: [
    { type: 'boolean', key: 'oauth', label: 'OAuth providers', defaultValue: true },
    { type: 'boolean', key: 'error', label: 'Show credential error', defaultValue: false },
  ],
  snippets: [
    snippet(slug, 'react', { notes: 'onSubmit throws an Error with a user-facing message on failure.' }),
    snippet(slug, 'nextjs', { dependencies: ['zod'], notes: 'useActionState + a server action. Replace signIn from @/lib/auth with your provider.', order: ['app/(auth)/login/page.tsx', 'app/(auth)/login/login-form.tsx', 'app/(auth)/login/actions.ts'] }),
    snippet(slug, 'vue', { dependencies: ['vue-router'], notes: 'Pass a submit function that rejects with an Error on failure.' }),
    snippet(slug, 'angular', { notes: 'Reactive forms + HttpClient; provideHttpClient() must be registered.' }),
    snippet(slug, 'html-css', { notes: 'Works without JavaScript as a normal POST form.', order: ['login.html', 'login.css'] }),
    snippet(slug, 'js', { notes: 'Progressive enhancement for login.html: validation + fetch.' }),
  ],
  relatedSlugs: ['register-page', 'forgot-reset-password', 'auth-split-layout', 'form-validation'],
};

export default loginPage;
