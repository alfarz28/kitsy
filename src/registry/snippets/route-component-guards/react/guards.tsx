import type { ReactNode } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { checkAccess, redirectFor, type Requirement } from './route-access';
import { useSession } from './session';

/**
 * Route guard for React Router v6/v7 layouts:
 * <Route element={<RequireAccess requirement={{ permission: ['read', 'billing'] }} />}>
 *   <Route path="billing" element={<BillingPage />} />
 * </Route>
 */
export function RequireAccess({ requirement }: { requirement: Requirement }) {
  const { role, status } = useSession();
  const location = useLocation();

  if (status === 'loading') return <p role="status" className="p-6 text-sm text-zinc-500">Checking access...</p>;

  const target = redirectFor(checkAccess(role, requirement), location.pathname + location.search);
  return target ? <Navigate to={target} replace /> : <Outlet />;
}

/** Component-level gate. Hide by default, or pass a fallback that explains why. */
export function Gate({ requirement, fallback = null, children }: { requirement: Requirement; fallback?: ReactNode; children: ReactNode }) {
  const { role } = useSession();
  return checkAccess(role, requirement).ok ? <>{children}</> : <>{fallback}</>;
}

/** Usage */
export function ProjectToolbar() {
  return (
    <div className="flex gap-2">
      <Gate requirement={{ permission: ['create', 'projects'] }}>
        <button type="button">New project</button>
      </Gate>
      <Gate
        requirement={{ permission: ['delete', 'projects'] }}
        fallback={<button type="button" disabled title="Admins only">Delete</button>}
      >
        <button type="button">Delete</button>
      </Gate>
    </div>
  );
}
