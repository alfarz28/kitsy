import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'forgot-reset-password';

const forgotResetPassword: ModuleDefinition = {
  slug,
  title: 'Forgot & Reset Password',
  summary: 'Three-step recovery: request a link, confirm it was sent, choose a new password.',
  description:
    'The full recovery loop with the security details built in: the request step answers the same way whether or not the account exists, reset tokens are stored hashed with a 30 minute expiry and single use, resend has a cooldown, and a successful reset signs out every other session.',
  category: 'pages',
  tags: ['password reset', 'forgot password', 'auth', 'tokens', 'email'],
  isTemplate: true,
  supportsViewportSwitch: true,
  controls: [
    {
      type: 'segmented',
      key: 'step',
      label: 'Step',
      defaultValue: 'request',
      options: [
        { label: 'Request', value: 'request' },
        { label: 'Sent', value: 'sent' },
        { label: 'Reset', value: 'reset' },
      ],
    },
  ],
  snippets: [
    snippet(slug, 'react', { notes: 'Two components: ForgotPassword (steps 1-2) and ResetPassword (step 3).' }),
    snippet(slug, 'nextjs', {
      dependencies: ['zod', '@node-rs/argon2'],
      notes: 'Assumes Prisma models User, PasswordResetToken (tokenHash unique) and Session.',
      order: ['app/(auth)/forgot-password/actions.ts', 'app/(auth)/forgot-password/page.tsx', 'app/(auth)/reset-password/page.tsx', 'app/(auth)/reset-password/reset-form.tsx'],
    }),
    snippet(slug, 'vue', { dependencies: ['vue-router'], notes: 'One route component; ?token= switches it to the reset step.' }),
    snippet(slug, 'angular', { notes: 'Reads ?token= from ActivatedRoute; needs provideHttpClient().' }),
    snippet(slug, 'html-css', { notes: 'Server-rendered markup for all three steps.', order: ['forgot-password.html', 'forgot-password.css'] }),
  ],
  relatedSlugs: ['login-page', 'auth-split-layout', 'form-validation'],
};

export default forgotResetPassword;
