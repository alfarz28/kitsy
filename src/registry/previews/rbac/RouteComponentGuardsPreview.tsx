import { useMemo, useState, type ReactNode } from 'react';
import { Lock } from 'lucide-react';
import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { clonePresetConfig } from '@/features/rbac-studio/presets';
import { evaluate } from '@/features/rbac-studio/evaluator';
import { PButton, str } from '../kit';

type Check = [action: string, resource: string];

const ROUTES: { path: string; label: string; requires: Check | null }[] = [
  { path: '/projects', label: 'Projects', requires: ['read', 'projects'] },
  { path: '/billing', label: 'Billing', requires: ['read', 'billing'] },
  { path: '/admin/users', label: 'Admin', requires: ['create', 'users'] },
];

const ACTIONS: { label: string; requires: Check; route: string }[] = [
  { label: 'New project', requires: ['create', 'projects'], route: '/projects' },
  { label: 'Delete project', requires: ['delete', 'projects'], route: '/projects' },
  { label: 'Update payment method', requires: ['update', 'billing'], route: '/billing' },
  { label: 'Download invoices', requires: ['read', 'billing'], route: '/billing' },
  { label: 'Invite user', requires: ['create', 'users'], route: '/admin/users' },
  { label: 'Remove user', requires: ['delete', 'users'], route: '/admin/users' },
];

export function RouteComponentGuardsPreview({ values }: PreviewProps) {
  const mode = str(values, 'mode', 'disable');
  const config = useMemo(() => clonePresetConfig('saas'), []);
  const [role, setRole] = useState('member');
  const [path, setPath] = useState('/projects');
  const [log, setLog] = useState<string[]>([]);

  const allowed = (c: Check) => evaluate(config, role, c[0], c[1]);
  const route = ROUTES.find((r) => r.path === path)!;
  const routeDecision = route.requires ? allowed(route.requires) : null;
  const routeOk = !routeDecision || routeDecision.allowed;

  const push = (line: string) => setLog((l) => [line, ...l].slice(0, 4));

  const navigate = (to: string) => {
    const target = ROUTES.find((r) => r.path === to)!;
    const d = target.requires ? allowed(target.requires) : null;
    setPath(to);
    push(d && !d.allowed ? `GET ${to} → guard redirect /forbidden (missing ${target.requires![1]}:${target.requires![0]})` : `GET ${to} → render`);
  };

  const gated = (a: (typeof ACTIONS)[number]): ReactNode => {
    const d = allowed(a.requires);
    if (!d.allowed && mode === 'hide') return null;
    return (
      <PButton
        key={a.label}
        variant="outline"
        size="sm"
        disabled={!d.allowed}
        title={d.allowed ? undefined : d.trace}
        onClick={() => push(`${a.label}: allowed (${d.grantedBy === role ? 'direct' : `via ${d.grantedBy}`})`)}
      >
        {!d.allowed && <Lock className="h-3 w-3" aria-hidden />}
        {a.label}
      </PButton>
    );
  };

  const visibleActions = ACTIONS.filter((a) => a.route === path);
  const rendered = visibleActions.map(gated).filter(Boolean);

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div role="radiogroup" aria-label="Signed-in role" className="flex flex-wrap items-center gap-1.5">
        <span className="mr-1 text-xs text-muted-foreground">Signed in as</span>
        {config.roles.map((r) => (
          <button
            key={r.id}
            type="button"
            role="radio"
            aria-checked={role === r.id}
            onClick={() => {
              setRole(r.id);
              push(`session.role = '${r.id}'`);
            }}
            className={cn('focus-ring rounded-md border px-2.5 py-1 font-mono text-xs', role === r.id ? 'border-foreground bg-foreground text-background' : 'border-border hover:border-border-strong')}
          >
            {r.id}
          </button>
        ))}
      </div>

      <div className="overflow-hidden rounded-lg border border-border bg-surface">
        <nav aria-label="Mock app" className="flex gap-1 overflow-x-auto border-b border-border px-2 py-2 scrollbar-thin">
          {ROUTES.map((r) => {
            const ok = !r.requires || allowed(r.requires).allowed;
            return (
              <button
                key={r.path}
                type="button"
                onClick={() => navigate(r.path)}
                aria-current={path === r.path ? 'page' : undefined}
                className={cn('focus-ring inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1.5 text-sm', path === r.path ? 'bg-muted font-medium' : 'text-muted-foreground hover:text-foreground')}
              >
                {!ok && <Lock className="h-3 w-3" aria-label="Locked" />}
                {r.label}
              </button>
            );
          })}
        </nav>
        <div className="min-h-40 p-4">
          {routeOk ? (
            <div className="animate-fade-in">
              <p className="font-mono text-xs text-muted-foreground">{path}</p>
              <h3 className="mt-1 font-semibold">{route.label}</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {rendered.length ? rendered : <p className="text-sm text-muted-foreground">No actions available for this role.</p>}
              </div>
            </div>
          ) : (
            <div role="alert" className="animate-fade-in">
              <p className="font-mono text-xs text-muted-foreground">/forbidden</p>
              <h3 className="mt-1 font-semibold">You do not have access</h3>
              <p className="mt-1 text-sm text-muted-foreground">{routeDecision!.trace}</p>
            </div>
          )}
        </div>
      </div>

      <div className="rounded-lg border border-border bg-code-bg p-3 font-mono text-[12px]" aria-live="polite">
        {log.length === 0 ? (
          <p className="text-muted-foreground">Switch roles and click around: guard decisions appear here.</p>
        ) : (
          log.map((l, i) => <p key={`${l}-${i}`} className={i === 0 ? 'text-foreground' : 'text-muted-foreground'}>{l}</p>)
        )}
      </div>
    </div>
  );
}
