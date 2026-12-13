import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'register-page';

const registerPage: ModuleDefinition = {
  slug,
  title: 'Register Page',
  summary: 'Sign up form with a password strength meter, optional company field and duplicate-email handling.',
  description:
    'Account creation with the details that are easy to forget: a password meter that tells people what to add instead of just turning red, an optional company field, values preserved after a failed server submit, a 409 path for an email that already exists, and a redirect to email verification.',
  category: 'pages',
  tags: ['register', 'sign up', 'password strength', 'auth', 'server actions'],
  isTemplate: true,
  supportsViewportSwitch: true,
  controls: [
    { type: 'boolean', key: 'meter', label: 'Password meter', defaultValue: true },
    { type: 'boolean', key: 'company', label: 'Company field', defaultValue: false },
  ],
  snippets: [
    snippet(slug, 'react', { notes: 'passwordStrength() is framework-free; reuse it on the server.', order: ['register-form.tsx', 'password-strength.ts'] }),
    snippet(slug, 'nextjs', { dependencies: ['zod'], notes: 'Implement createUser/emailExists in @/lib/users with your ORM.', order: ['app/(auth)/signup/page.tsx', 'app/(auth)/signup/register-form.tsx', 'app/(auth)/signup/actions.ts', 'lib/password-strength.ts'] }),
    snippet(slug, 'vue', { notes: 'Strength is a computed; pass a submit function that rejects on failure.' }),
    snippet(slug, 'angular', { notes: 'Custom strongPassword validator plus a signal-based meter.' }),
    snippet(slug, 'html-css', { notes: 'The meter is pure CSS driven by data-score.', order: ['register.html', 'register.css'] }),
    snippet(slug, 'js', { notes: 'Updates data-score on input and posts JSON on submit.' }),
  ],
  relatedSlugs: ['login-page', 'form-validation', 'auth-split-layout'],
};

export default registerPage;
