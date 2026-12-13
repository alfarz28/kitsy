import type { CodeFile } from '@/registry/types';
import type { RbacConfig } from '../types';
import { corePolicy, header, sampleCheck } from './shared';

export function generateAngular(config: RbacConfig): CodeFile[] {
  const s = sampleCheck(config);

  const service = `${header(config)}
import { Injectable, computed, signal, type Signal } from '@angular/core';
import { can, getEffectivePermissions, type Action, type Resource, type Role } from './rbac.policy';

@Injectable({ providedIn: 'root' })
export class RbacService {
  private readonly currentRole = signal<Role | null>(null);

  readonly role = this.currentRole.asReadonly();
  readonly isAuthenticated = computed(() => this.currentRole() !== null);
  readonly permissions = computed(() => {
    const role = this.currentRole();
    return role ? getEffectivePermissions(role) : null;
  });

  setRole(role: Role | null): void {
    this.currentRole.set(role);
  }

  can(action: Action, resource: Resource): boolean {
    const role = this.currentRole();
    return role !== null && can(role, action, resource);
  }

  /** Reactive variant for templates and computed() chains. */
  permission(action: Action, resource: Resource): Signal<boolean> {
    return computed(() => this.can(action, resource));
  }
}
`;

  const directive = `${header(config)}
import { Directive, TemplateRef, ViewContainerRef, effect, inject, input } from '@angular/core';
import type { Action, Resource } from './rbac.policy';
import { RbacService } from './rbac.service';

export interface PermissionCheck {
  action: Action;
  resource: Resource;
}

/**
 * <button *hasPermission="{ action: '${s.action}', resource: '${s.resource}' }; else locked">Edit</button>
 * <ng-template #locked>Read only</ng-template>
 */
@Directive({ selector: '[hasPermission]' })
export class HasPermissionDirective {
  private readonly rbac = inject(RbacService);
  private readonly templateRef = inject<TemplateRef<unknown>>(TemplateRef);
  private readonly viewContainer = inject(ViewContainerRef);
  private rendered: 'allowed' | 'else' | null = null;

  readonly hasPermission = input.required<PermissionCheck>();
  readonly hasPermissionElse = input<TemplateRef<unknown> | null>(null);

  constructor() {
    effect(() => {
      const { action, resource } = this.hasPermission();
      const elseTemplate = this.hasPermissionElse();
      const next = this.rbac.can(action, resource) ? 'allowed' : elseTemplate ? 'else' : null;
      if (next === this.rendered) return;
      this.viewContainer.clear();
      if (next === 'allowed') this.viewContainer.createEmbeddedView(this.templateRef);
      if (next === 'else' && elseTemplate) this.viewContainer.createEmbeddedView(elseTemplate);
      this.rendered = next;
    });
  }
}
`;

  const guard = `${header(config)}
import { inject } from '@angular/core';
import { Router, type CanActivateFn } from '@angular/router';
import type { Action, Resource } from './rbac.policy';
import { RbacService } from './rbac.service';

/**
 * { path: '${s.resource.replace(/_/g, '-')}', canActivate: [permissionGuard('${s.action}', '${s.resource}')], loadComponent: ... }
 */
export function permissionGuard(action: Action, resource: Resource): CanActivateFn {
  return (_route, state) => {
    const rbac = inject(RbacService);
    const router = inject(Router);
    if (!rbac.isAuthenticated()) {
      return router.createUrlTree(['/login'], { queryParams: { next: state.url } });
    }
    return rbac.can(action, resource) ? true : router.createUrlTree(['/403']);
  };
}
`;

  return [
    { filename: 'rbac.service.ts', language: 'ts', code: service },
    { filename: 'has-permission.directive.ts', language: 'ts', code: directive },
    { filename: 'permission.guard.ts', language: 'ts', code: guard },
    { filename: 'rbac.policy.ts', language: 'ts', code: corePolicy(config) },
  ];
}
