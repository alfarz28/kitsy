import { Router, type Request, type Response } from 'express';
import { buildAuthUrl, configFromEnv, createPkcePair, exchangeCode, randomToken, safeEqual, verifyIdToken } from './lib/google-oauth';
import { SESSION_COOKIE, flowCookieOptions, issueSessionToken, readSessionToken, sessionCookieOptions } from './lib/session';
import { linkGoogleAccount } from './lib/link-google-account';

const config = configFromEnv();
const APP_URL = process.env.APP_URL ?? 'http://localhost:5173';

/** Only same-app paths are allowed as returnTo, so the login can't be used as an open redirect. */
function safeReturnTo(value: unknown): string {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : '/';
}

export const googleAuthRouter = Router();

// 1. Start: create state + PKCE, remember them in short-lived HttpOnly cookies, redirect to Google.
googleAuthRouter.get('/auth/google', async (req: Request, res: Response) => {
  const state = randomToken();
  const { verifier, challenge } = await createPkcePair();
  res.cookie('g_state', state, flowCookieOptions);
  res.cookie('g_verifier', verifier, flowCookieOptions);
  res.cookie('g_return', safeReturnTo(req.query.returnTo), flowCookieOptions);
  res.redirect(buildAuthUrl(config, { state, codeChallenge: challenge }));
});

// 2. Callback: check state, exchange the code with the verifier, verify id_token, link the user, set the session.
googleAuthRouter.get('/auth/google/callback', async (req: Request, res: Response) => {
  const { code, state, error } = req.query as Record<string, string | undefined>;
  const returnTo = safeReturnTo(req.cookies.g_return);
  const verifier = req.cookies.g_verifier as string | undefined;
  const expectedState = req.cookies.g_state as string | undefined;
  for (const name of ['g_state', 'g_verifier', 'g_return']) res.clearCookie(name, { path: '/' });

  if (error) return res.redirect(`${APP_URL}/auth/callback?error=${encodeURIComponent(error)}`);
  if (!code || !verifier || !safeEqual(state, expectedState)) {
    return res.redirect(`${APP_URL}/auth/callback?error=invalid_state`);
  }

  try {
    const tokens = await exchangeCode(config, code, verifier);
    const profile = await verifyIdToken(config, tokens.id_token);
    const user = await linkGoogleAccount(profile);
    res.cookie(SESSION_COOKIE, await issueSessionToken(user.id), sessionCookieOptions);
    res.redirect(`${APP_URL}${returnTo}`);
  } catch (err) {
    console.error('Google sign-in failed', err);
    res.redirect(`${APP_URL}/auth/callback?error=sign_in_failed`);
  }
});

googleAuthRouter.get('/auth/me', async (req: Request, res: Response) => {
  const userId = await readSessionToken(req.cookies[SESSION_COOKIE]);
  if (!userId) return res.status(401).json({ error: 'unauthenticated' });
  res.json({ userId });
});

googleAuthRouter.post('/auth/logout', (_req: Request, res: Response) => {
  res.clearCookie(SESSION_COOKIE, { path: '/' });
  res.status(204).end();
});
