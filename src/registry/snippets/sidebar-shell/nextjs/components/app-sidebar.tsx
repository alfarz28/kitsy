'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { ChevronsLeft, ChevronsRight, FolderKanban, Home, Menu, Settings, Users } from 'lucide-react';

const NAV = [
  { href: '/dashboard', label: 'Overview', icon: Home },
  { href: '/projects', label: 'Projects', icon: FolderKanban },
  { href: '/members', label: 'Members', icon: Users },
  { href: '/settings', label: 'Settings', icon: Settings },
];

export function AppSidebar({ defaultCollapsed }: { defaultCollapsed: boolean }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(defaultCollapsed);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => setMobileOpen(false), [pathname]);

  const toggleCollapsed = () => {
    const next = !collapsed;
    setCollapsed(next);
    document.cookie = `sidebar:collapsed=${next ? '1' : '0'}; path=/; max-age=31536000; samesite=lax`;
  };

  const links = (iconOnly: boolean) => (
    <nav aria-label="Main" className="flex flex-col gap-0.5 p-3">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            title={iconOnly ? label : undefined}
            className={`flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm ${active ? 'bg-zinc-100 font-medium dark:bg-zinc-800' : 'text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-900'}`}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden />
            <span className={iconOnly ? 'sr-only' : ''}>{label}</span>
          </Link>
        );
      })}
    </nav>
  );

  return (
    <>
      <aside className={`sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-zinc-200 md:flex dark:border-zinc-800 ${collapsed ? 'w-16' : 'w-60'}`}>
        {links(collapsed)}
        <button
          type="button"
          onClick={toggleCollapsed}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          aria-pressed={collapsed}
          className="mx-3 mb-3 mt-auto inline-flex h-9 items-center justify-center rounded-md hover:bg-zinc-100 dark:hover:bg-zinc-900"
        >
          {collapsed ? <ChevronsRight className="h-4 w-4" aria-hidden /> : <ChevronsLeft className="h-4 w-4" aria-hidden />}
        </button>
      </aside>

      <button
        type="button"
        className="fixed left-3 top-3 z-40 inline-flex h-10 w-10 items-center justify-center rounded-md border border-zinc-200 bg-white md:hidden dark:border-zinc-800 dark:bg-zinc-950"
        aria-label="Open navigation"
        onClick={() => setMobileOpen(true)}
      >
        <Menu className="h-5 w-5" aria-hidden />
      </button>
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Navigation" onKeyDown={(e) => e.key === 'Escape' && setMobileOpen(false)}>
          <button type="button" aria-label="Close navigation" className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative h-full w-72 bg-white dark:bg-zinc-950">{links(false)}</aside>
        </div>
      )}
    </>
  );
}
