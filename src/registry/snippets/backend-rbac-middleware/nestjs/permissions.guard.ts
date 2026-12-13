import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { can, isRole, type Action, type Resource } from './rbac';
import { PERMISSIONS_KEY, PUBLIC_KEY } from './permissions.decorator';

/**
 * Register globally so a forgotten decorator fails closed:
 * providers: [{ provide: APP_GUARD, useClass: PermissionsGuard }]
 * Routes without @RequirePermissions only require an authenticated user.
 */
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const targets = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(PUBLIC_KEY, targets)) return true;

    const user = context.switchToHttp().getRequest<{ user?: { role?: unknown } }>().user;
    const role = user?.role;
    if (!isRole(role)) throw new UnauthorizedException('Sign in to continue.');

    const required = this.reflector.getAllAndMerge<Array<[Action, Resource]>>(PERMISSIONS_KEY, targets) ?? [];
    const missing = required.filter(([action, resource]) => !can(role, action, resource));
    if (missing.length) {
      throw new ForbiddenException({ message: 'Forbidden', required: missing.map(([a, r]) => `${r}:${a}`) });
    }
    return true;
  }
}
