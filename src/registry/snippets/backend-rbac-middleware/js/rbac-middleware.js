// Express middleware in plain JavaScript (CommonJS-free ESM). Pairs with rbac.js
// from the Permission Engine module.
import { can, isRole } from './rbac.js';

function deny(res, status, detail, required) {
  res
    .status(status)
    .type('application/problem+json')
    .json({ type: 'about:blank', title: status === 401 ? 'Unauthorized' : 'Forbidden', status, detail, ...(required ? { required } : {}) });
}

/**
 * @param {import('./rbac.js').Action} action
 * @param {import('./rbac.js').Resource} resource
 * @returns {import('express').RequestHandler}
 */
export function requirePermission(action, resource) {
  return (req, res, next) => {
    const role = req.user?.role;
    if (!isRole(role)) return deny(res, 401, 'Sign in to continue.');
    if (!can(role, action, resource)) return deny(res, 403, `Missing permission ${resource}:${action}.`, `${resource}:${action}`);
    next();
  };
}

// Usage:
// app.delete('/api/projects/:id', authenticate, requirePermission('delete', 'projects'), deleteProject);
