import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select, type SelectOption } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { cn } from '@/lib/cn';
import { componentFromPath, validateRoutes } from './routes';
import type { RouteAccess, RouteLayout, StarterRoute } from './types';
import type { RouteStarterApi } from './useRouteStarter';

const LAYOUT_OPTIONS: SelectOption[] = [
  { value: 'public', label: 'public', description: 'Header with public nav' },
  { value: 'app', label: 'app', description: 'Sidebar shell for signed-in pages' },
  { value: 'auth', label: 'auth', description: 'Centered, no navigation' },
];

const ACCESS_OPTIONS: SelectOption[] = [
  { value: 'public', label: 'public', description: 'Anyone' },
  { value: 'protected', label: 'protected', description: 'Signed-in users' },
  { value: 'role:admin', label: 'role:admin', description: 'Admins only' },
];

const COLS = 'md:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)_minmax(0,1.25fr)_112px_128px_52px_auto]';

export function RouteListEditor({ api }: { api: RouteStarterApi }) {
  const { config } = api;
  const issues = useMemo(() => validateRoutes(config.routes), [config.routes]);
  const pathRefs = useRef(new Map<string, HTMLInputElement>());
  const [focusId, setFocusId] = useState<string | null>(null);

  useEffect(() => {
    if (!focusId) return;
    const el = pathRefs.current.get(focusId);
    el?.focus();
    el?.select();
    setFocusId(null);
  }, [focusId, config.routes]);

  const onPath = (route: StarterRoute, path: string) => {
    // Keep the component name in step with the path until someone edits it by hand.
    const follows = route.component === componentFromPath(route.path);
    api.updateRoute(route.id, follows ? { path, component: componentFromPath(path) } : { path });
  };

  return (
    <div>
      <div aria-hidden className={cn('hidden gap-2 px-3 pb-2 font-mono text-[11px] text-muted-foreground md:grid', COLS)}>
        <span>path</span>
        <span>label</span>
        <span>component</span>
        <span>layout</span>
        <span>access</span>
        <span>nav</span>
        <span className="w-[100px]" />
      </div>
      <ol className="grid gap-2">
        {config.routes.map((route, i) => {
          const rowIssues = issues.get(route.id) ?? [];
          const fieldIssue = (field: string) => rowIssues.some((x) => x.field === field);
          const n = i + 1;
          const errorId = `route-${route.id}-issues`;
          return (
            <li key={route.id} className="rounded-lg border border-border bg-background p-3 md:px-3 md:py-2">
              <div className={cn('grid grid-cols-2 items-center gap-2', COLS)}>
                <Field label="Path" id={`route-${route.id}-path`} className="col-span-2 md:col-span-1">
                  <Input
                    id={`route-${route.id}-path`}
                    ref={(el) => {
                      if (el) pathRefs.current.set(route.id, el);
                      else pathRefs.current.delete(route.id);
                    }}
                    value={route.path}
                    onChange={(e) => onPath(route, e.target.value)}
                    aria-invalid={fieldIssue('path') || undefined}
                    aria-describedby={rowIssues.length ? errorId : undefined}
                    className="font-mono text-[12px]"
                    spellCheck={false}
                    autoComplete="off"
                  />
                </Field>
                <Field label="Label" id={`route-${route.id}-label`}>
                  <Input
                    id={`route-${route.id}-label`}
                    value={route.label}
                    onChange={(e) => api.updateRoute(route.id, { label: e.target.value })}
                    aria-invalid={fieldIssue('label') || undefined}
                    autoComplete="off"
                  />
                </Field>
                <Field label="Component" id={`route-${route.id}-component`}>
                  <Input
                    id={`route-${route.id}-component`}
                    value={route.component}
                    onChange={(e) => api.updateRoute(route.id, { component: e.target.value })}
                    aria-invalid={fieldIssue('component') || undefined}
                    className="font-mono text-[12px]"
                    spellCheck={false}
                    autoComplete="off"
                  />
                </Field>
                <Field label="Layout" id={`route-${route.id}-layout`}>
                  <Select
                    id={`route-${route.id}-layout`}
                    value={route.layout}
                    onChange={(v) => api.updateRoute(route.id, { layout: v as RouteLayout })}
                    options={LAYOUT_OPTIONS}
                    className="w-full"
                    triggerClassName="font-mono"
                    menuMinWidth={240}
                  />
                </Field>
                <Field label="Access" id={`route-${route.id}-access`}>
                  <Select
                    id={`route-${route.id}-access`}
                    value={route.access}
                    onChange={(v) => api.updateRoute(route.id, { access: v as RouteAccess })}
                    options={ACCESS_OPTIONS}
                    className="w-full"
                    triggerClassName="font-mono"
                    menuMinWidth={200}
                  />
                </Field>
                <div className="flex items-center md:justify-center">
                  <Switch
                    checked={route.showInNav}
                    onChange={(v) => api.updateRoute(route.id, { showInNav: v })}
                    label={`Show ${route.label || route.path} in navigation`}
                    showLabel={false}
                  />
                  <span aria-hidden className="ml-2 text-xs text-muted-foreground md:hidden">
                    In nav
                  </span>
                </div>
                <div className="col-span-2 flex items-center justify-end gap-0.5 md:col-span-1">
                  <Button variant="ghost" size="icon-sm" onClick={() => api.moveRoute(route.id, -1)} disabled={i === 0} aria-label={`Move route ${n} up`}>
                    <ArrowUp size={14} aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => api.moveRoute(route.id, 1)}
                    disabled={i === config.routes.length - 1}
                    aria-label={`Move route ${n} down`}
                  >
                    <ArrowDown size={14} aria-hidden />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => api.removeRoute(route.id)}
                    disabled={config.routes.length <= 1}
                    aria-label={`Remove route ${n}`}
                    title={config.routes.length <= 1 ? 'Keep at least one route' : undefined}
                  >
                    <Trash2 size={14} aria-hidden />
                  </Button>
                </div>
              </div>
              {rowIssues.length > 0 && (
                <ul id={errorId} className="mt-2 grid gap-0.5 text-[11.5px] text-warning">
                  {rowIssues.map((x) => (
                    <li key={x.field + x.message}>
                      <span className="font-mono">{x.field}</span>: {x.message}
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        })}
      </ol>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <Button variant="outline" onClick={() => setFocusId(api.addRoute())}>
          <Plus size={14} aria-hidden /> Add route
        </Button>
        <span className="text-xs text-muted-foreground">Order here is the order in routeList and in the nav.</span>
      </div>
    </div>
  );
}

function Field({ label, id, className, children }: { label: string; id: string; className?: string; children: ReactNode }) {
  return (
    <div className={cn('grid min-w-0 gap-1', className)}>
      <label htmlFor={id} className="font-mono text-[11px] text-muted-foreground md:sr-only">
        {label}
      </label>
      {children}
    </div>
  );
}
