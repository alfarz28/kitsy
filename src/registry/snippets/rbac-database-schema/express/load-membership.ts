import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { hasPermission, loadPermissions, type PermissionSet } from './permissions.repository';

const prisma = new PrismaClient();

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      user?: { id: string };
      membership?: { workspaceId: string; roleKey: string; permissions: PermissionSet };
    }
  }
}

/** Mount on /workspaces/:workspaceId. Loads the caller's role and permissions once per request. */
export const loadMembership: RequestHandler = async (req: Request, res: Response, next: NextFunction) => {
  try {
    if (!req.user) return res.status(401).json({ title: 'Unauthorized', status: 401 });
    const workspaceId = req.params.workspaceId;
    const result = await loadPermissions(prisma, req.user.id, workspaceId);
    if (!result) return res.status(404).json({ title: 'Not Found', status: 404 });
    req.membership = { workspaceId, ...result };
    next();
  } catch (err) {
    next(err);
  }
};

export function requireWorkspacePermission(action: string, resource: string): RequestHandler {
  return (req, res, next) => {
    if (!req.membership) return next(new Error('loadMembership must run first'));
    if (hasPermission(req.membership.permissions, action, resource)) return next();
    res.status(403).json({ title: 'Forbidden', status: 403, required: `${resource}:${action}` });
  };
}

/*
const ws = express.Router({ mergeParams: true });
ws.use(loadMembership);
ws.delete('/projects/:id', requireWorkspacePermission('delete', 'projects'), deleteProject);
app.use('/workspaces/:workspaceId', authenticate, ws);
*/
