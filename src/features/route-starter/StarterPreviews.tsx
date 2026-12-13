import { useMemo, useState } from 'react';
import { ChevronRight, File, Folder, Lock, ShieldCheck } from 'lucide-react';
import type { CodeFile } from '@/registry/types';
import { Segmented } from '@/components/ui/Segmented';
import { Select } from '@/components/ui/Select';
import { cn } from '@/lib/cn';
import { fileTree, type TreeNode } from './generators';
import { hasParams, layoutsInUse, prepareRoutes, type PreparedRoute } from './routes';
import type { RouteAccess, RouteLayout, StarterRoute } from './types';

export function FolderTree({ files, label = 'Generated files' }: { files: CodeFile[]; label?: string }) {
  const tree = useMemo(() => fileTree(files), [files]);
  return (
    <ul aria-label={label} className="font-mono text-[12px] leading-6">
      {tree.children.map((n) => (
        <TreeItem key={n.path} node={n} depth={0} />
      ))}
    </ul>
  );
}

function TreeItem({ node, depth }: { node: TreeNode; depth: number }) {
  const folder = node.children.length > 0;
  const Icon = folder ? Folder : File;
  return (
    <li>
      <span className="flex min-w-0 items-center gap-1.5" style={{ paddingLeft: depth * 14 }}>
        <Icon size={13} strokeWidth={1.75} aria-hidden className={cn('shrink-0', folder ? 'text-foreground' : 'text-muted-foreground')} />
        <span className={cn('truncate', folder ? 'text-foreground' : 'text-muted-foreground')}>
          {node.name}
          {folder && '/'}
        </span>
      </span>
      {folder && (
        <ul>
          {node.children.map((c) => (
            <TreeItem key={c.path} node={c} depth={depth + 1} />
          ))}
        </ul>
      )}
    </li>
  );
}

const ACCESS_TONE: Record<RouteAccess, string> = {
  public: 'border-border text-muted-foreground',
  protected: 'border-transparent bg-info-bg text-info',
  'role:admin': 'border-transparent bg-warning-bg text-warning',
};

export function AccessTag({ access }: { access: RouteAccess }) {
  return (
    <span className={cn('inline-flex shrink-0 items-center gap-1 rounded border px-1.5 font-mono text-[10.5px] leading-[18px]', ACCESS_TONE[access])}>
      {access !== 'public' && (access === 'protected' ? <Lock size={10} aria-hidden /> : <ShieldCheck size={10} aria-hidden />)}
      {access}
    </span>
  );
}

/** Routes grouped by layout, each pointing at the component it renders. */
export function RouteMap({ routes }: { routes: StarterRoute[] }) {
  const prepared = useMemo(() => prepareRoutes(routes), [routes]);
  return (
    <div className="grid gap-4">
      {layoutsInUse(prepared).map((layout) => (
        <div key={layout}>
          <p className="mb-1.5 font-mono text-[11px] text-muted-foreground">({layout})</p>
          <ul className="grid gap-1">
            {prepared
              .filter((r) => r.layout === layout)
              .map((r) => (
                <li key={r.path} className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 rounded-md bg-surface-subtle px-2 py-1.5 text-[12px]">
                  <code className="min-w-0 truncate font-mono text-foreground">{r.path}</code>
                  <ChevronRight size={12} aria-hidden className="shrink-0 text-muted-foreground" />
                  <code className="min-w-0 truncate font-mono text-muted-foreground">{r.component}</code>
                  <span className="ml-auto flex items-center gap-1.5">
                    {!r.showInNav && <span className="font-mono text-[10.5px] text-muted-foreground">hidden</span>}
                    <AccessTag access={r.access} />
                  </span>
                </li>
              ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

type Viewer = 'visitor' | 'member' | 'admin';

function allowed(access: RouteAccess, viewer: Viewer): boolean {
  if (access === 'public') return true;
  if (viewer === 'visitor') return false;
  return access === 'role:admin' ? viewer === 'admin' : true;
}

function samplePath(path: string): string {
  return path.replace(/:(\w+)/g, (_, k: string) => (/id$/i.test(k) ? '42' : 'example'));
}

/**
 * A small in-page router: the nav is built from showInNav routes, access is
 * checked for the chosen viewer, and blocked routes show where the guard sends you.
 */
export function RouteSimulator({ routes, authGuard = true, layoutShell = true }: { routes: StarterRoute[]; authGuard?: boolean; layoutShell?: boolean }) {
  const prepared = useMemo(() => prepareRoutes(routes), [routes]);
  const [viewer, setViewer] = useState<Viewer>('member');
  const [currentPath, setCurrentPath] = useState<string | null>(null);
  const current = prepared.find((r) => r.path === currentPath) ?? prepared[0];
  if (!current) return <p className="text-sm text-muted-foreground">Add a route to preview navigation.</p>;

  const login = prepared.find((r) => /login|sign-?in/.test(r.path)) ?? prepared.find((r) => r.layout === 'auth');
  const canSee = (r: PreparedRoute) => !authGuard || allowed(r.access, viewer);
  const ok = canSee(current);
  const layout: RouteLayout = layoutShell ? current.layout : 'public';
  const navItems = prepared.filter((r) => r.showInNav && !hasParams(r.path) && canSee(r) && (!layoutShell || r.layout === layout));
  const hiddenDetail = prepared.filter((r) => hasParams(r.path));

  const navList = (vertical: boolean) =>
    navItems.length > 0 ? (
      <ul className={cn('flex gap-1', vertical ? 'flex-col' : 'flex-wrap items-center')}>
        {navItems.map((r) => (
          <li key={r.path}>
            <button
              type="button"
              onClick={() => setCurrentPath(r.path)}
              aria-current={r.path === current.path ? 'page' : undefined}
              className={cn(
                'focus-ring rounded px-2 py-1 text-left text-[12px] transition-colors',
                r.path === current.path ? 'bg-muted font-medium text-foreground' : 'text-muted-foreground hover:text-foreground',
                vertical && 'w-full',
              )}
            >
              {r.label}
            </button>
          </li>
        ))}
      </ul>
    ) : (
      <span className="text-[11px] text-muted-foreground">No nav items for this viewer</span>
    );

  const page = ok ? (
    <div className="p-4">
      <p className="font-mono text-[11px] text-muted-foreground">{current.component}</p>
      <p className="mt-1 text-base font-semibold">{current.label}</p>
      {hiddenDetail.length > 0 && current.layout !== 'auth' && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {hiddenDetail
            .filter((r) => r.path.startsWith(current.path === '/' ? '/__none__' : `${current.path}/`))
            .map((r) => (
              <button
                key={r.path}
                type="button"
                onClick={() => setCurrentPath(r.path)}
                className="focus-ring rounded border border-border px-2 py-1 font-mono text-[11px] text-muted-foreground hover:text-foreground"
              >
                Open {samplePath(r.path)}
              </button>
            ))}
        </div>
      )}
    </div>
  ) : (
    <div role="status" className="p-4 text-[12px]">
      {viewer === 'visitor' ? (
        <>
          <p className="font-medium text-foreground">Redirected to {login ? <code className="font-mono">{login.path}</code> : 'sign in'}</p>
          <p className="mt-1 text-muted-foreground">
            <code className="font-mono">{current.path}</code> is {current.access}; the guard keeps the original path in <code className="font-mono">from</code>.
          </p>
        </>
      ) : (
        <>
          <p className="font-medium text-danger">Access denied</p>
          <p className="mt-1 text-muted-foreground">Members cannot open role:admin routes.</p>
        </>
      )}
    </div>
  );

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        {authGuard ? (
          <Segmented<Viewer>
            ariaLabel="View as"
            size="xs"
            value={viewer}
            onChange={setViewer}
            options={[
              { value: 'visitor', label: 'Visitor' },
              { value: 'member', label: 'Member' },
              { value: 'admin', label: 'Admin' },
            ]}
          />
        ) : (
          <span className="text-[11px] text-muted-foreground">Auth guard off: every route is reachable.</span>
        )}
        <Select
          aria-label="Go to route"
          value={current.path}
          onChange={setCurrentPath}
          options={prepared.map((r) => ({ value: r.path, label: r.path, description: r.label }))}
          className="w-[180px]"
          triggerClassName="font-mono"
          menuMinWidth={220}
        />
      </div>
      <div className="@container overflow-hidden rounded-lg border border-border bg-background">
        <div className="flex items-center gap-2 border-b border-border bg-surface-subtle px-3 py-1.5">
          <span aria-hidden className="flex gap-1">
            <span className="size-2 rounded-full bg-border-strong" />
            <span className="size-2 rounded-full bg-border-strong" />
            <span className="size-2 rounded-full bg-border-strong" />
          </span>
          <code className="min-w-0 flex-1 truncate rounded bg-background px-2 py-0.5 font-mono text-[11px] text-muted-foreground">{samplePath(current.path)}</code>
        </div>
        {layout === 'app' ? (
          <div className="grid min-h-[180px] @md:grid-cols-[140px_minmax(0,1fr)]">
            <nav aria-label="Preview app navigation" className="border-b border-border p-2 @md:border-b-0 @md:border-r">
              {navList(true)}
            </nav>
            {page}
          </div>
        ) : layout === 'auth' ? (
          <div className="grid min-h-[180px] place-items-center bg-surface-subtle">
            <div className="w-[min(100%,260px)] rounded-lg border border-border bg-background">{page}</div>
          </div>
        ) : (
          <div className="min-h-[180px]">
            <nav aria-label="Preview site navigation" className="border-b border-border px-2 py-1.5">
              {navList(false)}
            </nav>
            {page}
          </div>
        )}
      </div>
    </div>
  );
}
