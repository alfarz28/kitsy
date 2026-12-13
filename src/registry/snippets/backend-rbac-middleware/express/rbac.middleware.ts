import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { can, isRole, type Action, type Resource, type Role } from './rbac';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Set by your authentication middleware (session, JWT, API key). */
      user?: { id: string; role: Role };
    }
  }
}

type Check = [Action, Resource];

function deny(res: Response, status: 401 | 403, detail: string, required?: string) {
  res.status(status).type('application/problem+json').json({
    type: 'about:blank',
    title: status === 401 ? 'Unauthorized' : 'Forbidden',
    status,
    detail,
    ...(required && { required }),
  });
}

/** router.delete('/projects/:id', requirePermission('delete', 'projects'), handler) */
export function requirePermission(action: Action, resource: Resource): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const role = req.user?.role;
    if (!role || !isRole(role)) return deny(res, 401, 'Sign in to continue.');
    if (!can(role, action, resource)) return deny(res, 403, `Missing permission ${resource}:${action}.`, `${resource}:${action}`);
    next();
  };
}

/** Passes when any one of the checks passes. */
export function requireAny(...checks: Check[]): RequestHandler {
  return (req, res, next) => {
    const role = req.user?.role;
    if (!role || !isRole(role)) return deny(res, 401, 'Sign in to continue.');
    if (checks.some(([a, r]) => can(role, a, r))) return next();
    deny(res, 403, 'Missing any of the required permissions.', checks.map(([a, r]) => `${r}:${a}`).join(' | '));
  };
}

/*
Usage:
const router = express.Router();
router.get('/projects', requirePermission('read', 'projects'), listProjects);
router.post('/projects', requirePermission('create', 'projects'), createProject);
router.delete('/projects/:id', requirePermission('delete', 'projects'), deleteProject);
router.get('/billing', requireAny(['read', 'billing'], ['update', 'billing']), getBilling);
*/
