/** Pure data for the Google OAuth 2.0 flow stepper: every payload is derived from the inputs, so it can be tested. */

export interface FlowInput {
  pkce: boolean;
  scopes: string;
  state: string;
  verifier: string;
  challenge: string;
  clientId?: string;
  redirectUri?: string;
  returnTo?: string;
}

export interface FlowStep {
  id: 'click' | 'generate' | 'redirect' | 'callback' | 'session';
  title: string;
  summary: string;
  /** Where this step runs. */
  actor: 'Browser' | 'Your server' | 'Google';
  payloadLabel: string;
  payload: string;
  checks: string[];
}

export const EXAMPLE_CLIENT_ID = '1234567890-abc123.apps.googleusercontent.com';
export const EXAMPLE_REDIRECT_URI = 'http://localhost:3000/api/auth/google/callback';
export const GOOGLE_AUTH_ENDPOINT = 'https://accounts.google.com/o/oauth2/v2/auth';
export const GOOGLE_TOKEN_ENDPOINT = 'https://oauth2.googleapis.com/token';

export const SCOPE_OPTIONS = [
  { value: 'openid email profile', label: 'openid email profile' },
  { value: 'openid email', label: 'openid email' },
] as const;

export function authorizationUrl(input: FlowInput): string {
  const params = new URLSearchParams({
    client_id: input.clientId ?? EXAMPLE_CLIENT_ID,
    redirect_uri: input.redirectUri ?? EXAMPLE_REDIRECT_URI,
    response_type: 'code',
    scope: input.scopes,
    state: input.state,
  });
  if (input.pkce) {
    params.set('code_challenge', input.challenge);
    params.set('code_challenge_method', 'S256');
  }
  params.set('prompt', 'select_account');
  return `${GOOGLE_AUTH_ENDPOINT}?${params.toString()}`;
}

const FLOW_COOKIE = 'HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=600';

export function buildFlowSteps(input: FlowInput): FlowStep[] {
  const returnTo = input.returnTo ?? '/dashboard';
  const withProfile = input.scopes.split(/\s+/).includes('profile');
  const url = authorizationUrl(input);
  const [urlBase, urlQuery] = url.split('?');

  const claims: Record<string, string | number | boolean> = {
    iss: 'https://accounts.google.com',
    aud: input.clientId ?? EXAMPLE_CLIENT_ID,
    sub: '110248495921238986420',
    email: 'ada@example.com',
    email_verified: true,
  };
  if (withProfile) {
    claims.name = 'Ada Example';
    claims.picture = 'https://lh3.googleusercontent.com/a/example';
  }
  claims.iat = 1767225600;
  claims.exp = 1767229200;

  return [
    {
      id: 'click',
      title: 'Click sign in',
      actor: 'Browser',
      summary: 'The button is a plain link to your backend. No Google SDK and no secret in the browser.',
      payloadLabel: 'Request',
      payload: `GET /api/auth/google?returnTo=${encodeURIComponent(returnTo)} HTTP/1.1\nHost: localhost:3000`,
      checks: ['returnTo must be a same-app path (starts with "/", not "//") to avoid an open redirect.'],
    },
    {
      id: 'generate',
      title: input.pkce ? 'Generate state & PKCE' : 'Generate state',
      actor: 'Your server',
      summary: input.pkce
        ? 'A random state ties the callback to this browser. The PKCE verifier stays on the server; only its SHA-256 hash goes to Google.'
        : 'A random state ties the callback to this browser. PKCE is off, so a stolen code could be redeemed by anyone holding the client secret.',
      payloadLabel: 'Generated values and cookies',
      payload: [
        `state          = ${input.state}`,
        ...(input.pkce
          ? [`code_verifier  = ${input.verifier}`, `code_challenge = BASE64URL(SHA256(code_verifier))`, `               = ${input.challenge}`]
          : []),
        '',
        `Set-Cookie: g_state=${input.state}; ${FLOW_COOKIE}`,
        ...(input.pkce ? [`Set-Cookie: g_verifier=${input.verifier}; ${FLOW_COOKIE}`] : []),
      ].join('\n'),
      checks: input.pkce
        ? ['32 random bytes each, from a CSPRNG.', 'Cookies are HttpOnly and expire after 10 minutes.']
        : ['Turn PKCE on: Google supports S256 for web clients and it costs one extra parameter.'],
    },
    {
      id: 'redirect',
      title: 'Redirect to Google',
      actor: 'Google',
      summary: 'The user picks an account and approves the scopes on Google’s consent screen.',
      payloadLabel: 'HTTP 302 Location',
      payload: `${urlBase}?\n  ${(urlQuery ?? '').split('&').join('\n  &')}`,
      checks: [
        'redirect_uri must match one of the Authorized redirect URIs exactly, including the port and path.',
        `Scopes requested: ${input.scopes}.`,
      ],
    },
    {
      id: 'callback',
      title: 'Callback & verify id_token',
      actor: 'Your server',
      summary: 'Compare state with the cookie, exchange the code for tokens, then verify the id_token signature and claims.',
      payloadLabel: 'Token exchange and example id_token claims',
      payload: [
        `GET /api/auth/google/callback?code=4/0AeanS0b...&state=${input.state}`,
        '',
        `POST ${GOOGLE_TOKEN_ENDPOINT}`,
        'Content-Type: application/x-www-form-urlencoded',
        '',
        `grant_type=authorization_code&code=4/0AeanS0b...&redirect_uri=...&client_id=...&client_secret=***${input.pkce ? `&code_verifier=${input.verifier}` : ''}`,
        '',
        '// Example claims (verified against Google JWKS):',
        JSON.stringify(claims, null, 2),
      ].join('\n'),
      checks: [
        'state from the query equals the g_state cookie (constant-time compare).',
        'iss is accounts.google.com, aud is your client ID, exp is in the future.',
        'Link accounts by sub; trust email only when email_verified is true.',
      ],
    },
    {
      id: 'session',
      title: 'Create session cookie',
      actor: 'Your server',
      summary: 'Issue your own session. Google tokens are not needed after sign-in unless you call Google APIs.',
      payloadLabel: 'Response',
      payload: [
        'HTTP/1.1 302 Found',
        `Location: ${returnTo}`,
        'Set-Cookie: session=eyJhbGciOiJIUzI1NiJ9...; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800',
        'Set-Cookie: g_state=; Max-Age=0; Path=/',
        ...(input.pkce ? ['Set-Cookie: g_verifier=; Max-Age=0; Path=/'] : []),
      ].join('\n'),
      checks: ['The session is signed with SESSION_SECRET (32+ characters).', 'SameSite=Lax still sends the cookie on the top-level redirect back from Google.'],
    },
  ];
}

/** Base64url without padding, as RFC 7636 requires. */
export function base64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

export async function generateFlowSecrets(): Promise<{ state: string; verifier: string; challenge: string }> {
  const random = (n: number) => base64Url(crypto.getRandomValues(new Uint8Array(n)));
  const state = random(32);
  const verifier = random(32);
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
  return { state, verifier, challenge: base64Url(new Uint8Array(digest)) };
}
