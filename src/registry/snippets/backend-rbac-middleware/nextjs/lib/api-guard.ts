import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';
import { can, type Action, type Resource, type Role } from '@/lib/rbac';
import { getCurrentRole } from '@/lib/rbac-server';

type RouteContext<P> = { params: Promise<P> };
type Handler<P> = (req: NextRequest, ctx: RouteContext<P> & { role: Role }) => Promise<Response> | Response;

/** Wrap a route handler: export const DELETE = guard('delete', 'projects', async (req, { params, role }) => ...) */
export function guard<P = Record<string, string>>(action: Action, resource: Resource, handler: Handler<P>) {
  return async (req: NextRequest, ctx: RouteContext<P>) => {
    const role = await getCurrentRole();
    if (!role) {
      return NextResponse.json({ title: 'Unauthorized', status: 401, detail: 'Sign in to continue.' }, { status: 401 });
    }
    if (!can(role, action, resource)) {
      return NextResponse.json(
        { title: 'Forbidden', status: 403, detail: `Missing permission ${resource}:${action}.`, required: `${resource}:${action}` },
        { status: 403 },
      );
    }
    return handler(req, { ...ctx, role });
  };
}
