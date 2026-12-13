import type { CodeFile } from '@/registry/types';
import type { RbacConfig } from '../types';
import { corePolicy, header, sampleCheck } from './shared';

export function generateNest(config: RbacConfig): CodeFile[] {
  const s = sampleCheck(config);
  const decorator = `${header(config)}
import { SetMetadata } from '@nestjs/common';
import type { Action, Resource } from './rbac.policy';

export interface RequiredPermission {
  action: Action;
  resource: Resource;
}

export const PERMISSIONS_KEY = 'rbac:permissions';

/**
 * @RequirePermissions({ action: '${s.action}', resource: '${s.resource}' })
 * Applies to a handler or a whole controller. Every listed permission is required.
 */
export const RequirePermissions = (...permissions: RequiredPermission[]) => SetMetadata(PERMISSIONS_KEY, permissions);
`;

  const guard = `${header(config)}
import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { can, isRole } from './rbac.policy';
import { PERMISSIONS_KEY, type RequiredPermission } from './permissions.decorator';

interface AuthenticatedRequest {
  user?: { id: string; role?: string };
}

/**
 * Register globally after your auth guard:
 *   providers: [{ provide: APP_GUARD, useClass: PermissionsGuard }]
 */
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<RequiredPermission[] | undefined>(PERMISSIONS_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!required?.length) return true;

    const { user } = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const role = user?.role;
    if (!isRole(role)) throw new UnauthorizedException('Sign in to continue.');

    const missing = required.filter((p) => !can(role, p.action, p.resource));
    if (missing.length) {
      throw new ForbiddenException({
        message: \`Role "\${role}" is missing required permissions\`,
        missing: missing.map((p) => \`\${p.resource}:\${p.action}\`),
      });
    }
    return true;
  }
}
`;
  return [
    { filename: 'permissions.decorator.ts', language: 'ts', code: decorator },
    { filename: 'permissions.guard.ts', language: 'ts', code: guard },
    { filename: 'rbac.policy.ts', language: 'ts', code: corePolicy(config) },
  ];
}
