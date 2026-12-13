import type { ReactNode } from 'react';
import { redirect } from 'next/navigation';
import { headers } from 'next/headers';
import { checkAccess, redirectFor } from '@/lib/route-access';
import { getCurrentRole } from '@/lib/rbac-server';

// Layout-level guard: every page under /billing inherits it.
// Keep middleware.ts as the first line of defense; this re-checks on render.
export default async function BillingLayout({ children }: { children: ReactNode }) {
  const role = await getCurrentRole();
  const path = (await headers()).get('x-pathname') ?? '/billing';
  const target = redirectFor(checkAccess(role, { permission: ['read', 'billing'] }), path);
  if (target) redirect(target);
  return <>{children}</>;
}
