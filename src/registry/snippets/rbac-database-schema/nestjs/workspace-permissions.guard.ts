import { CanActivate, ExecutionContext, ForbiddenException, Injectable, NotFoundException, SetMetadata, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PrismaService } from './prisma.service';
import { hasPermission, loadPermissions } from './permissions.repository';

export const WORKSPACE_PERMISSION = 'rbac:workspace-permission';
/** @WorkspacePermission('delete', 'projects') on a route under /workspaces/:workspaceId/... */
export const WorkspacePermission = (action: string, resource: string) => SetMetadata(WORKSPACE_PERMISSION, { action, resource });

@Injectable()
export class WorkspacePermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const required = this.reflector.get<{ action: string; resource: string } | undefined>(WORKSPACE_PERMISSION, context.getHandler());
    if (!required) return true;

    const req = context.switchToHttp().getRequest<{ user?: { id: string }; params: { workspaceId?: string }; permissions?: unknown }>();
    if (!req.user) throw new UnauthorizedException();
    const workspaceId = req.params.workspaceId;
    if (!workspaceId) throw new ForbiddenException('Route is missing :workspaceId');

    const membership = await loadPermissions(this.prisma, req.user.id, workspaceId);
    // 404, not 403: do not confirm that a workspace the user cannot see exists.
    if (!membership) throw new NotFoundException();
    if (!hasPermission(membership.permissions, required.action, required.resource)) {
      throw new ForbiddenException({ message: 'Forbidden', required: `${required.resource}:${required.action}` });
    }
    req.permissions = membership.permissions; // reuse in the handler without another query
    return true;
  }
}
