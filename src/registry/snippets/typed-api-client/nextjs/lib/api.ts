import 'server-only';
import { cookies } from 'next/headers';
import { createApiClient } from './api-client';

/**
 * Server-side client for calling your backend from Server Components and actions.
 * Forwards the user's session cookie; never import this into client components.
 */
export async function serverApi() {
  const cookieHeader = (await cookies()).toString();
  return createApiClient({
    baseUrl: process.env.API_URL!,
    timeoutMs: 5_000,
    getHeaders: () => ({ cookie: cookieHeader }),
  });
}
