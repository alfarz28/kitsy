import type { CodeFile } from '@/registry/types';
import type { RbacConfig } from '../types';
import { corePolicy, header, sampleCheck } from './shared';

export function generateExpress(config: RbacConfig): CodeFile[] {
  const s = sampleCheck(config);
  const route = s.resource.replace(/_/g, '-');
  const middleware = `${header(config)}
import type { RequestHandler } from 'express';
import { can, getEffectivePermissions, type Action, type Resource, type Role } from './rbac.policy';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      /** Set by your authentication middleware (session, JWT, API key). */
      user?: { id: string; role: Role };
    }
  }
}

/**
 * router.${s.action === 'delete' ? 'delete' : 'post'}('/${route}/:id', requirePermission('${s.action}', '${s.resource}'), handler)
 * 401 when no user is attached, 403 with the missing permission when the role lacks it.
 */
export function requirePermission(action: Action, resource: Resource): RequestHandler {
  return (req, res, next) => {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: 'unauthenticated', message: 'Sign in to continue.' });
      return;
    }
    if (!can(user.role, action, resource)) {
      res.status(403).json({
        error: 'forbidden',
        message: \`Role "\${user.role}" cannot \${action} \${resource}.\`,
        required: \`\${resource}:\${action}\`,
        granted: getEffectivePermissions(user.role)[resource],
      });
      return;
    }
    next();
  };
}

/** Passes when the role holds at least one of the listed permissions. */
export function requireAnyPermission(...checks: Array<[Action, Resource]>): RequestHandler {
  return (req, res, next) => {
    const user = req.user;
    if (!user) {
      res.status(401).json({ error: 'unauthenticated', message: 'Sign in to continue.' });
      return;
    }
    if (!checks.some(([action, resource]) => can(user.role, action, resource))) {
      res.status(403).json({ error: 'forbidden', required: checks.map(([a, r]) => \`\${r}:\${a}\`) });
      return;
    }
    next();
  };
}
`;
  return [
    { filename: 'rbac.middleware.ts', language: 'ts', code: middleware },
    { filename: 'rbac.policy.ts', language: 'ts', code: corePolicy(config) },
  ];
}
