import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'google-oauth-setup';
const LIB_NOTE = 'Copy google-oauth.ts and session.ts from the Plain TS tab, and link-google-account.ts from the Prisma tab, into lib/.';

const googleOAuthSetup: ModuleDefinition = {
  slug,
  title: 'Google OAuth 2.0 Setup',
  summary: 'Sign in with Google using the authorization code flow, state, PKCE (S256), id_token verification and an HttpOnly session cookie.',
  description:
    'A server-side Google sign-in you can read end to end: the backend creates state and a PKCE pair, redirects to Google, checks state on the callback, exchanges the code, verifies the id_token against Google JWKS with jose, links the account by sub and sets its own session cookie. Frontends only link to the backend and handle the error redirect, so the client secret never reaches the browser. See /docs/google-oauth for the Google Cloud Console steps.',
  category: 'rbac',
  tags: ['oauth', 'google', 'sign in', 'pkce', 'openid connect', 'session', 'auth'],
  featured: true,
  controls: [
    { type: 'boolean', key: 'pkce', label: 'Use PKCE (S256)', defaultValue: true },
    {
      type: 'select',
      key: 'scopes',
      label: 'Scopes',
      defaultValue: 'openid email profile',
      options: [
        { label: 'openid email profile', value: 'openid email profile' },
        { label: 'openid email', value: 'openid email' },
      ],
    },
  ],
  snippets: [
    snippet(slug, 'nextjs', {
      dependencies: ['jose', '@prisma/client'],
      notes: `Route handlers do the whole flow; the button is a plain link. ${LIB_NOTE}`,
      order: ['app/api/auth/google/route.ts', 'app/api/auth/google/callback/route.ts', 'components/google-sign-in-button.tsx', 'lib/google-oauth.ts', 'lib/session.ts', 'lib/link-google-account.ts', 'env.example'],
    }),
    snippet(slug, 'react', {
      notes: 'The SPA links to your backend (Express or NestJS tab) and shows errors on /auth/callback. Set VITE_API_URL.',
      order: ['GoogleSignInButton.tsx', 'AuthCallback.tsx'],
    }),
    snippet(slug, 'express', {
      dependencies: ['express', 'cookie-parser', 'cors', 'jose', '@prisma/client'],
      notes: LIB_NOTE,
      order: ['auth.google.ts', 'server.ts', 'env.example'],
    }),
    snippet(slug, 'nestjs', {
      dependencies: ['jose', 'cookie-parser', '@prisma/client'],
      notes: `Register cookie-parser in main.ts. ${LIB_NOTE}`,
      order: ['google-auth.controller.ts', 'google-auth.service.ts', 'google-auth.module.ts'],
    }),
    snippet(slug, 'vue', {
      notes: 'Pair with the Express or NestJS tab. Add a route { path: "/auth/callback", component: AuthCallback }.',
      order: ['GoogleSignInButton.vue', 'AuthCallback.vue'],
    }),
    snippet(slug, 'angular', {
      notes: 'Pair with the Express or NestJS tab. Needs provideHttpClient() and environment.apiUrl.',
      order: ['google-sign-in-button.component.ts', 'auth-callback.component.ts'],
    }),
    snippet(slug, 'prisma', {
      dependencies: ['@prisma/client', 'prisma'],
      notes: 'One user can hold several provider accounts; Google accounts are keyed by sub, never by email.',
      order: ['schema.prisma', 'link-google-account.ts'],
    }),
    snippet(slug, 'ts', {
      dependencies: ['jose'],
      notes: 'Framework-free helpers every server tab imports. Runs on Node 18+, Bun, Deno and edge runtimes.',
      order: ['google-oauth.ts', 'session.ts', 'env.example'],
    }),
  ],
  relatedSlugs: ['backend-rbac-middleware', 'login-page', 'rbac-database-schema'],
};

export default googleOAuthSetup;
