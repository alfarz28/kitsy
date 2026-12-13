import { can, isRole, type Action, type Resource, type Role } from './rbac';

/**
 * Framework-free wrapper for Fetch-style handlers (Hono, Bun.serve, Deno, Cloudflare
 * Workers, Next.js route handlers). Responses follow RFC 9457 problem+json.
 */
export type Handler<Ctx> = (req: Request, ctx: Ctx & { role: Role }) => Response | Promise<Response>;
export type ResolveRole = (req: Request) => Promise<Role | null> | Role | null;

function problem(status: 401 | 403, detail: string, extra: Record<string, unknown> = {}): Response {
  return new Response(JSON.stringify({ type: 'about:blank', title: status === 401 ? 'Unauthorized' : 'Forbidden', status, detail, ...extra }), {
    status,
    headers: { 'Content-Type': 'application/problem+json' },
  });
}

export function withPermission<Ctx extends object>(resolveRole: ResolveRole, action: Action, resource: Resource, handler: Handler<Ctx>) {
  return async (req: Request, ctx: Ctx): Promise<Response> => {
    const role = await resolveRole(req);
    if (!role || !isRole(role)) return problem(401, 'Sign in to continue.');
    if (!can(role, action, resource)) {
      // Say what was missing, never what would have been allowed.
      return problem(403, `Missing permission ${resource}:${action}.`, { required: `${resource}:${action}` });
    }
    return handler(req, { ...ctx, role });
  };
}
