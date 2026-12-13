import type { ReactNode } from 'react';
import { checkAccess, type Requirement } from '@/lib/route-access';
import { getCurrentRole } from '@/lib/rbac-server';

/**
 * Server Component gate: the protected markup is never sent to the client
 * when the check fails, unlike CSS or client-side hiding.
 */
export async function Gate({ requirement, fallback = null, children }: { requirement: Requirement; fallback?: ReactNode; children: ReactNode }) {
  const role = await getCurrentRole();
  return checkAccess(role, requirement).ok ? <>{children}</> : <>{fallback}</>;
}
