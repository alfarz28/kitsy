import { SetMetadata } from '@nestjs/common';
import type { Action, Resource } from './rbac';

export const PERMISSIONS_KEY = 'rbac:permissions';
export const PUBLIC_KEY = 'rbac:public';

/** All listed permissions are required. */
export const RequirePermissions = (...checks: Array<[Action, Resource]>) => SetMetadata(PERMISSIONS_KEY, checks);

/** Opt a route out of the global guard (health checks, webhooks with their own auth). */
export const Public = () => SetMetadata(PUBLIC_KEY, true);
