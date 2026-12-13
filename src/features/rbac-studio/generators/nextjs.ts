import type { CodeFile } from '@/registry/types';
import type { RbacConfig } from '../types';
import { corePolicy, firstReadableAction, header, q } from './shared';

export function generateNext(config: RbacConfig): CodeFile[] {
  const action = firstReadableAction(config);
  const routes = config.resources
    .map((r) => `  { prefix: '/dashboard/${r.replace(/_/g, '-')}', action: ${q(action)}, resource: ${q(r)} },`)
    .join('\n');

  const server = `${header(config)}
import 'server-only';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { jwtVerify } from 'jose';
import { can, isRole, type Action, type Resource, type Role } from './rbac';

const secret = new TextEncoder().encode(process.env.AUTH_SECRET);

/** Reads the role claim from the signed "session" cookie. Returns null when signed out or invalid. */
export async function getCurrentRole(): Promise<Role | null> {
  const token = (await cookies()).get('session')?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    return isRole(payload.role) ? payload.role : null;
  } catch {
    return null;
  }
}

/**
 * Use at the top of a Server Component, Route Handler or Server Action.
 * Redirects to /login when signed out and to /403 when the role lacks the permission.
 */
export async function requirePermission(action: Action, resource: Resource): Promise<Role> {
  const role = await getCurrentRole();
  if (!role) redirect('/login');
  if (!can(role, action, resource)) redirect('/403');
  return role;
}

export async function requireRole(...allowed: Role[]): Promise<Role> {
  const role = await getCurrentRole();
  if (!role) redirect('/login');
  if (!allowed.includes(role)) redirect('/403');
  return role;
}
`;

  const middleware = `${header(config)}
import { NextResponse, type NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { can, isRole, type Action, type Resource, type Role } from '@/lib/rbac';

interface RouteRule {
  prefix: string;
  action: Action;
  resource: Resource;
}

/** First matching prefix wins. Keep more specific prefixes first. */
const ROUTE_PERMISSIONS: RouteRule[] = [
${routes}
];

const secret = new TextEncoder().encode(process.env.AUTH_SECRET);

async function readRole(request: NextRequest): Promise<Role | null> {
  const token = request.cookies.get('session')?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret);
    return isRole(payload.role) ? payload.role : null;
  } catch {
    return null;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const rule = ROUTE_PERMISSIONS.find((r) => pathname.startsWith(r.prefix));
  if (!rule) return NextResponse.next();

  const role = await readRole(request);
  if (!role) {
    const login = new URL('/login', request.url);
    login.searchParams.set('next', pathname);
    return NextResponse.redirect(login);
  }
  if (!can(role, rule.action, rule.resource)) {
    return NextResponse.rewrite(new URL('/403', request.url), { status: 403 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*'],
};
`;

  return [
    { filename: 'lib/rbac.ts', language: 'ts', code: corePolicy(config) },
    { filename: 'lib/rbac-server.ts', language: 'ts', code: server },
    { filename: 'middleware.ts', language: 'ts', code: middleware },
  ];
}
