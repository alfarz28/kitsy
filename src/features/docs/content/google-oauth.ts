import type { DocPage } from '../types';

export const googleOAuth: DocPage = {
  slug: 'google-oauth',
  path: 'google-oauth',
  title: 'Google OAuth Setup',
  navLabel: 'Google OAuth Setup',
  lead: 'Add "Continue with Google" with the authorization code flow, a `state` check and PKCE. Your server talks to Google and issues its own HttpOnly session cookie, so no token or secret ever reaches the browser.',
  blocks: [
    { type: 'h2', id: 'how-the-flow-works', text: 'How the flow works' },
    { type: 'demo', demo: 'oauth-stepper', caption: 'Step through each hop to see the request, cookies and checks.' },
    { type: 'h2', id: 'google-cloud-console', text: 'Google Cloud Console' },
    { type: 'h3', id: 'create-a-project', text: 'Create a project' },
    {
      type: 'steps',
      items: [
        { title: 'Open the console', text: 'Go to [console.cloud.google.com](https://console.cloud.google.com) and pick or create a project for this app.' },
        { title: 'Separate environments', text: 'Use one project (or at least one OAuth client) per environment so a leaked development secret cannot sign in to production.' },
      ],
    },
    { type: 'h3', id: 'consent-screen', text: 'Configure the consent screen' },
    {
      type: 'steps',
      items: [
        { title: 'Open Google Auth Platform', text: 'In APIs & Services, open OAuth consent screen (shown as Google Auth Platform in newer consoles).' },
        { title: 'Choose the audience', text: '**Internal** limits sign-in to your Google Workspace organization. **External** allows any Google account; while the app is in Testing, only listed test users can sign in.' },
        { title: 'Fill in branding', text: 'App name, support email, and the authorized domain of your production site.' },
        { title: 'Add scopes', text: 'Add `openid`, `email` and `profile`. These are non-sensitive, so no Google verification review is needed for them.' },
      ],
    },
    { type: 'h3', id: 'create-oauth-client', text: 'Create the OAuth client' },
    {
      type: 'steps',
      items: [
        { title: 'Create credentials', text: 'Credentials, Create credentials, OAuth client ID, application type **Web application**.' },
        { title: 'Authorized JavaScript origins', text: 'Add `http://localhost:5173` and `https://yourapp.com`. Origins have no path and no trailing slash.' },
        { title: 'Authorized redirect URIs', text: 'Add `http://localhost:3000/api/auth/google/callback` and `https://yourapp.com/api/auth/google/callback`. Google compares these exactly, including scheme, port and path.' },
        { title: 'Copy the credentials', text: 'Copy the client ID and client secret into your server environment. Never ship the secret to the browser.' },
      ],
    },
    {
      type: 'table',
      head: ['Setting', 'Development', 'Production'],
      rows: [
        ['JavaScript origin', '`http://localhost:5173`', '`https://yourapp.com`'],
        ['Redirect URI', '`http://localhost:3000/api/auth/google/callback`', '`https://yourapp.com/api/auth/google/callback`'],
      ],
    },
    { type: 'h2', id: 'environment-variables', text: 'Environment variables' },
    {
      type: 'code',
      tabs: [
        {
          label: '.env',
          language: 'bash',
          code: 'GOOGLE_CLIENT_ID=1234567890-abc123.apps.googleusercontent.com\nGOOGLE_CLIENT_SECRET=replace-me\nGOOGLE_REDIRECT_URI=http://localhost:3000/api/auth/google/callback\nAPP_URL=http://localhost:5173\n# 32+ random characters: openssl rand -base64 32\nSESSION_SECRET=replace-with-a-long-random-string',
        },
      ],
    },
    {
      type: 'callout',
      tone: 'warning',
      title: 'Keep .env out of git',
      text: 'Add `.env` to `.gitignore` and commit an `.env.example` with placeholders instead. Rotate the client secret in the console if it is ever committed.',
    },
    { type: 'h2', id: 'security-checklist', text: 'Security checklist' },
    {
      type: 'checklist',
      items: [
        '**state**: a random value stored in an HttpOnly cookie and compared on the callback, so a forged callback from another site fails.',
        '**PKCE (S256)**: send `code_challenge` to Google and `code_verifier` with the token exchange, so a stolen code is useless on its own.',
        '**Cookies**: session and flow cookies are `HttpOnly`, `Secure` in production and `SameSite=Lax`. Flow cookies expire after 10 minutes.',
        '**Verify the id_token on the server**: check the signature against Google JWKS, `iss`, `aud` (your client ID) and `exp`. Do not trust profile data sent from the browser.',
        '**Link accounts by `sub`**: emails can change; `sub` is stable. Match an existing user by email only when `email_verified` is true.',
        '**Safe redirects**: only accept a `returnTo` that is a same-app path, never a full URL.',
      ],
    },
    { type: 'h2', id: 'code', text: 'Code for your stack' },
    {
      type: 'p',
      text: 'Server tabs (Next.js, Express, NestJS) run the whole flow. Frontend tabs (React, Vue, Angular) only link to the server and show errors. The shared helpers live in the Plain TS tab and use `jose` for JWT checks.',
    },
    { type: 'snippets', module: 'google-oauth-setup' },
    { type: 'h2', id: 'troubleshooting', text: 'Troubleshooting' },
    {
      type: 'table',
      head: ['Error', 'Cause'],
      rows: [
        ['`redirect_uri_mismatch`', 'The redirect URI in the request is not listed exactly in the OAuth client. Check port, path and trailing slash.'],
        ['`invalid_grant`', 'The code was already used, expired, or the `code_verifier` does not match the challenge.'],
        ['`access_denied`', 'The user cancelled, or the app is in Testing and the account is not a test user.'],
        ['State mismatch', 'The flow cookie was not sent back. Check that the callback is on the same site as the start route and that `SameSite` is `Lax`, not `Strict`.'],
      ],
    },
  ],
};
