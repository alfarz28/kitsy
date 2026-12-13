import { inject } from '@angular/core';
import { Router, type CanMatchFn, type Route, type UrlSegment } from '@angular/router';
import { checkAccess, redirectFor, type Requirement } from './route-access';
import { SessionService } from './session.service';

/**
 * canMatch (not canActivate) so a forbidden lazy route's bundle is never downloaded.
 * { path: 'billing', canMatch: [accessGuard], data: { access: { permission: ['read', 'billing'] } }, loadComponent: ... }
 */
export const accessGuard: CanMatchFn = async (route: Route, segments: UrlSegment[]) => {
  const router = inject(Router);
  const role = await inject(SessionService).role();
  const requirement = route.data?.['access'] as Requirement | undefined;
  const path = '/' + segments.map((s) => s.path).join('/');
  const target = redirectFor(checkAccess(role, requirement), path);
  return target ? router.parseUrl(target) : true;
};
