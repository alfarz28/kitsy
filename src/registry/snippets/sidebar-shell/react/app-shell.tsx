import { useEffect, useState, type ReactNode } from 'react';
import { ChevronsLeft, ChevronsRight, FolderKanban, Home, Menu, Settings, Users } from 'lucide-react';

const NAV = [
  { href: '/', label: 'Overview', icon: Home },
  { href: '/projects', label: 'Projects', icon: FolderKanban },
  { href: '/members', label: 'Members', icon: Users },
  { href: '/settings', label: 'Settings', icon: Settings },
];

const STORAGE_KEY = 'app-shell:collapsed';

interface AppShellProps {
  currentPath: string;
  workspaces: { id: string; name: string }[];
  workspaceId: string;
  onWorkspaceChange: (id: string) => void;
  children: ReactNode;
}

export function AppShell({ currentPath, workspaces, workspaceId, onWorkspaceChange, children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem(STORAGE_KEY) === '1');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => localStorage.setItem(STORAGE_KEY, collapsed ? '1' : '0'), [collapsed]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setMobileOpen(false);
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const sidebar = (isCollapsed: boolean) => (
    <div className="flex h-full flex-col gap-4 p-3">
      <label className={isCollapsed ? 'sr-only' : 'block'}>
        <span className="sr-only">Workspace</span>
        <select
          value={workspaceId}
          onChange={(e) => onWorkspaceChange(e.target.value)}
          className="h-9 w-full rounded-md border border-zinc-200 bg-white px-2 text-sm dark:border-zinc-800 dark:bg-zinc-950"
        >
          {workspaces.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
        </select>
      </label>
      <nav aria-label="Main" className="flex flex-1 flex-col gap-0.5">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = currentPath === href;
          return (
            <a
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              title={isCollapsed ? label : undefined}
              className={`flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm ${active ? 'bg-zinc-100 font-medium dark:bg-zinc-800' : 'text-zinc-600 hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-900'}`}
            >
              <Icon className="h-4 w-4 shrink-0" aria-hidden />
              <span className={isCollapsed ? 'sr-only' : ''}>{label}</span>
            </a>
          );
        })}
      </nav>
    </div>
  );

  return (
    <div className="flex min-h-dvh">
      <aside className={`hidden shrink-0 border-r border-zinc-200 transition-[width] duration-200 md:block dark:border-zinc-800 ${collapsed ? 'w-16' : 'w-60'}`}>
        {sidebar(collapsed)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button type="button" aria-label="Close navigation" className="absolute inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative h-full w-72 bg-white dark:bg-zinc-950">{sidebar(false)}</aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-2 border-b border-zinc-200 px-4 dark:border-zinc-800">
          <button type="button" className="inline-flex h-10 w-10 items-center justify-center rounded-md md:hidden" aria-label="Open navigation" onClick={() => setMobileOpen(true)}>
            <Menu className="h-5 w-5" aria-hidden />
          </button>
          <button
            type="button"
            className="hidden h-8 w-8 items-center justify-center rounded-md hover:bg-zinc-100 md:inline-flex dark:hover:bg-zinc-900"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-pressed={collapsed}
            onClick={() => setCollapsed((c) => !c)}
          >
            {collapsed ? <ChevronsRight className="h-4 w-4" aria-hidden /> : <ChevronsLeft className="h-4 w-4" aria-hidden />}
          </button>
        </header>
        <main id="main" className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
