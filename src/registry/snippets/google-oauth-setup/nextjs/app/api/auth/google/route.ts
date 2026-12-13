import { NextResponse, type NextRequest } from 'next/server';
import { buildAuthUrl, configFromEnv, createPkcePair, randomToken } from '@/lib/google-oauth';
import { flowCookieOptions } from '@/lib/session';

export async function GET(request: NextRequest) {
  const state = randomToken();
  const { verifier, challenge } = await createPkcePair();
  const returnTo = request.nextUrl.searchParams.get('returnTo') ?? '/';

  const res = NextResponse.redirect(buildAuthUrl(configFromEnv(), { state, codeChallenge: challenge }));
  res.cookies.set('g_state', state, flowCookieOptions);
  res.cookies.set('g_verifier', verifier, flowCookieOptions);
  res.cookies.set('g_return', returnTo.startsWith('/') && !returnTo.startsWith('//') ? returnTo : '/', flowCookieOptions);
  return res;
}
