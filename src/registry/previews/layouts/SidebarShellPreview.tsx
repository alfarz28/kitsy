import { useEffect, useState } from 'react';
import { ChevronsLeft, ChevronsRight, FolderKanban, Home, Menu, Settings, Users, X } from 'lucide-react';
import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { bool } from '../kit';

const NAV = [
  { id: 'overview', label: 'Overview', icon: Home },
  { id: 'projects', label: 'Projects', icon: FolderKanban },
  { id: 'members', label: 'Members', icon: Users },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const WORKSPACES = [
  { id: 'acme', name: 'Acme Inc' },
  { id: 'personal', name: 'Personal' },
  { id: 'sandbox', name: 'Sandbox' },
];

export function SidebarShellPreview({ values }: PreviewProps) {
  const collapsedControl = bool(values, 'collapsed');
  const showWorkspace = bool(values, 'workspace');
  const [collapsed, setCollapsed] = useState(collapsedControl);
  const [active, setActive] = useState('overview');
  const [workspace, setWorkspace] = useState('acme');
  const [drawer, setDrawer] = useState(false);

  useEffect(() => setCollapsed(collapsedControl), [collapsedControl]);

  useEffect(() => {
    if (!drawer) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDrawer(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [drawer]);

  const current = NAV.find((n) => n.id === active)!;
  const wsName = WORKSPACES.find((w) => w.id === workspace)!.name;

  const sidebar = (iconOnly: boolean) => (
    <div className="flex h-full flex-col gap-4 p-3">
      {showWorkspace && !iconOnly && (
        <label className="block">
          <span className="sr-only">Workspace</span>
          <select
            value={workspace}
            onChange={(e) => setWorkspace(e.target.value)}
            className="focus-ring h-9 w-full rounded-md border border-border bg-surface px-2 text-sm"
          >
            {WORKSPACES.map((w) => <option key={w.id} value={w.id}>{w.name}</option>)}
          </select>
        </label>
      )}
      {showWorkspace && iconOnly && (
        <span title={wsName} className="mx-auto flex h-9 w-9 items-center justify-center rounded-md border border-border text-xs font-semibold" aria-label={`Workspace: ${wsName}`}>
          {wsName[0]}
        </span>
      )}
      <nav aria-label="Main (preview)" className="flex flex-col gap-0.5">
        {NAV.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              setActive(id);
              setDrawer(false);
            }}
            aria-current={active === id ? 'page' : undefined}
            title={iconOnly ? label : undefined}
            className={cn(
              'focus-ring flex h-9 items-center gap-2.5 rounded-md px-2.5 text-sm',
              iconOnly && 'justify-center px-0',
              active === id ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground hover:bg-surface-subtle hover:text-foreground',
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden />
            <span className={iconOnly ? 'sr-only' : ''}>{label}</span>
          </button>
        ))}
      </nav>
    </div>
  );

  return (
    <div className="relative flex h-full min-h-[440px] w-full overflow-hidden bg-background text-foreground">
      <aside className={cn('hidden shrink-0 border-r border-border bg-surface-subtle transition-[width] duration-200 @md:block', collapsed ? 'w-16' : 'w-56')}>
        {sidebar(collapsed)}
      </aside>

      {drawer && (
        <div className="absolute inset-0 z-20 @md:hidden" role="dialog" aria-modal="true" aria-label="Navigation">
          <button type="button" aria-label="Close navigation" className="absolute inset-0 bg-black/40" onClick={() => setDrawer(false)} />
          <aside className="animate-slide-in relative h-full w-64 border-r border-border bg-background">
            <button type="button" onClick={() => setDrawer(false)} aria-label="Close navigation" className="focus-ring absolute right-2 top-2 inline-flex h-9 w-9 items-center justify-center rounded-md hover:bg-muted">
              <X className="h-4 w-4" aria-hidden />
            </button>
            <div className="pt-10">{sidebar(false)}</div>
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="flex h-14 items-center gap-2 border-b border-border px-3">
          <button type="button" onClick={() => setDrawer(true)} aria-label="Open navigation" className="focus-ring inline-flex h-10 w-10 items-center justify-center rounded-md hover:bg-muted @md:hidden">
            <Menu className="h-5 w-5" aria-hidden />
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            aria-pressed={collapsed}
            className="focus-ring hidden h-8 w-8 items-center justify-center rounded-md hover:bg-muted @md:inline-flex"
          >
            {collapsed ? <ChevronsRight className="h-4 w-4" aria-hidden /> : <ChevronsLeft className="h-4 w-4" aria-hidden />}
          </button>
          <p className="truncate text-sm">
            {showWorkspace && <span className="text-muted-foreground">{wsName} / </span>}
            <span className="font-medium">{current.label}</span>
          </p>
        </header>
        <main className="min-h-0 flex-1 overflow-auto p-5 scrollbar-thin">
          <h2 className="text-lg font-semibold tracking-tight">{current.label}</h2>
          <p className="mt-1 text-sm text-muted-foreground">Content area placeholder for the {current.label.toLowerCase()} route.</p>
          <div className="mt-5 grid gap-3 @lg:grid-cols-2">
            {Array.from({ length: 4 }, (_, i) => (
              <div key={i} className="h-24 rounded-lg border border-border bg-surface-subtle" />
            ))}
          </div>
        </main>
      </div>
    </div>
  );
}
