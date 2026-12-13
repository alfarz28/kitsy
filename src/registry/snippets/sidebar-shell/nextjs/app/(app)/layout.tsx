import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import { AppSidebar } from '@/components/app-sidebar';

export default async function AppLayout({ children }: { children: ReactNode }) {
  // Read the collapsed state on the server so the first paint has the right width.
  const collapsed = (await cookies()).get('sidebar:collapsed')?.value === '1';

  return (
    <div className="flex min-h-dvh">
      <AppSidebar defaultCollapsed={collapsed} />
      <main id="main" className="min-w-0 flex-1 p-6">{children}</main>
    </div>
  );
}
