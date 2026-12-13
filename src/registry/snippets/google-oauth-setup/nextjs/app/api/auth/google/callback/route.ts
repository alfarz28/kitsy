import { NextResponse, type NextRequest } from 'next/server';
import { configFromEnv, exchangeCode, safeEqual, verifyIdToken } from '@/lib/google-oauth';
import { SESSION_COOKIE, issueSessionToken, sessionCookieOptions } from '@/lib/session';
import { linkGoogleAccount } from '@/lib/link-google-account';

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const code = params.get('code');
  const error = params.get('error');
  const expectedState = request.cookies.get('g_state')?.value;
  const verifier = request.cookies.get('g_verifier')?.value;
  const returnTo = request.cookies.get('g_return')?.value ?? '/';

  const fail = (reason: string) => {
    const res = NextResponse.redirect(new URL(`/login?error=${encodeURIComponent(reason)}`, request.url));
    for (const name of ['g_state', 'g_verifier', 'g_return']) res.cookies.delete(name);
    return res;
  };

  if (error) return fail(error);
  if (!code || !verifier || !safeEqual(params.get('state') ?? undefined, expectedState)) return fail('invalid_state');

  try {
    const config = configFromEnv();
    const tokens = await exchangeCode(config, code, verifier);
    const profile = await verifyIdToken(config, tokens.id_token);
    const user = await linkGoogleAccount(profile);

    const res = NextResponse.redirect(new URL(returnTo, request.url));
    res.cookies.set(SESSION_COOKIE, await issueSessionToken(user.id), sessionCookieOptions);
    for (const name of ['g_state', 'g_verifier', 'g_return']) res.cookies.delete(name);
    return res;
  } catch (err) {
    console.error('Google sign-in failed', err);
    return fail('sign_in_failed');
  }
}
