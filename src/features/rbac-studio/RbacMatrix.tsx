import { useState } from 'react';
import { Segmented } from '@/components/ui/Segmented';
import { cn } from '@/lib/cn';
import { effectiveCell } from './evaluator';
import type { RbacStudioApi } from './useRbacStudio';

export function RbacMatrix({ api }: { api: RbacStudioApi }) {
  const { config } = api;
  const [view, setView] = useState<'role' | 'all'>('role');
  const [selected, setSelected] = useState(config.roles[0]?.id ?? '');
  const roleId = config.roles.some((r) => r.id === selected) ? selected : config.roles[0].id;

  return (
    <div>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <Segmented
          size="xs"
          ariaLabel="Matrix view"
          value={view}
          onChange={setView}
          options={[
            { value: 'role', label: 'Single role' },
            { value: 'all', label: 'All roles matrix' },
          ]}
        />
        <span className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-[3px] bg-primary" aria-hidden /> direct</span>
          <span className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-[3px] border border-dashed border-foreground/60 bg-muted" aria-hidden /> inherited</span>
        </span>
      </div>

      {view === 'role' ? (
        <>
          <div role="tablist" aria-label="Role" className="scrollbar-thin mb-3 flex gap-1 overflow-x-auto border-b border-border">
            {config.roles.map((r) => (
              <button
                key={r.id}
                type="button"
                role="tab"
                aria-selected={r.id === roleId}
                onClick={() => setSelected(r.id)}
                className={cn(
                  'focus-ring relative h-9 shrink-0 rounded-sm px-2.5 font-mono text-[12.5px] transition-colors',
                  r.id === roleId ? 'text-foreground' : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {r.id}
                {r.id === roleId && <span aria-hidden className="absolute inset-x-2 -bottom-px h-px bg-foreground" />}
              </button>
            ))}
          </div>
          <SingleRoleGrid api={api} roleId={roleId} />
        </>
      ) : (
        <AllRolesGrid api={api} />
      )}
    </div>
  );
}

function SingleRoleGrid({ api, roleId }: { api: RbacStudioApi; roleId: string }) {
  const { config } = api;
  const editable = (resource: string, action: string) => !effectiveCell(config, roleId, action, resource).inheritedFrom || effectiveCell(config, roleId, action, resource).direct;

  const toggleCells = (cells: Array<[string, string]>) => {
    const targets = cells.filter(([res, act]) => editable(res, act));
    if (!targets.length) return;
    const allOn = targets.every(([res, act]) => effectiveCell(config, roleId, act, res).direct);
    api.setMany(roleId, targets, !allOn);
  };

  return (
    <div className="scrollbar-thin overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[520px] text-[13px]">
        <caption className="sr-only">Permissions for role {roleId}</caption>
        <thead>
          <tr className="border-b border-border bg-surface-subtle">
            <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Resource</th>
            {config.actions.map((action) => (
              <th key={action} scope="col" className="px-1 py-1.5 text-center">
                <button
                  type="button"
                  onClick={() => toggleCells(config.resources.map((r) => [r, action]))}
                  className="focus-ring rounded px-1.5 py-0.5 font-mono text-[11.5px] font-medium text-muted-foreground hover:bg-muted hover:text-foreground"
                  title={`Toggle ${action} on every resource`}
                >
                  {action}
                </button>
              </th>
            ))}
            <th scope="col" className="px-2 py-2 text-right text-xs font-medium text-muted-foreground">
              <span className="sr-only">Row actions</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {config.resources.map((resource) => (
            <tr key={resource} className="border-b border-border last:border-0">
              <th scope="row" className="px-3 py-2 text-left font-mono text-[12.5px] font-medium">{resource}</th>
              {config.actions.map((action) => {
                const cell = effectiveCell(config, roleId, action, resource);
                const inherited = cell.granted && !cell.direct;
                return (
                  <td key={action} className="px-1 py-1.5 text-center">
                    <label className={cn('inline-flex flex-col items-center gap-0.5', inherited ? 'cursor-default' : 'cursor-pointer')} title={inherited ? `Inherited from ${cell.inheritedFrom}` : undefined}>
                      <input
                        type="checkbox"
                        checked={cell.granted}
                        disabled={inherited}
                        onChange={(e) => api.setGrant(roleId, resource, action, e.target.checked)}
                        aria-label={`${roleId} can ${action} ${resource}${inherited ? ` (inherited from ${cell.inheritedFrom})` : ''}`}
                        className={cn('focus-ring h-4 w-4 rounded accent-[var(--fg)]', inherited && 'opacity-60')}
                      />
                      {inherited && <span className="rounded bg-muted px-1 font-mono text-[9.5px] leading-[14px] text-muted-foreground">inherited</span>}
                    </label>
                  </td>
                );
              })}
              <td className="px-2 py-1.5 text-right">
                <button
                  type="button"
                  onClick={() => toggleCells(config.actions.map((a) => [resource, a]))}
                  className="focus-ring whitespace-nowrap rounded px-1.5 py-0.5 text-[11.5px] text-muted-foreground hover:bg-muted hover:text-foreground"
                >
                  Toggle all
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function AllRolesGrid({ api }: { api: RbacStudioApi }) {
  const { config } = api;
  return (
    <div className="scrollbar-thin overflow-x-auto rounded-lg border border-border">
      <table className="w-full min-w-[640px] text-[13px]">
        <caption className="sr-only">Permissions for every role</caption>
        <thead>
          <tr className="border-b border-border bg-surface-subtle">
            <th scope="col" className="px-3 py-2 text-left text-xs font-medium text-muted-foreground">Resource</th>
            {config.roles.map((r) => (
              <th key={r.id} scope="col" className="px-2 py-2 text-left font-mono text-[11.5px] font-medium text-muted-foreground">{r.id}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {config.resources.map((resource) => (
            <tr key={resource} className="border-b border-border align-top last:border-0">
              <th scope="row" className="px-3 py-2 text-left font-mono text-[12.5px] font-medium">{resource}</th>
              {config.roles.map((role) => (
                <td key={role.id} className="px-2 py-2">
                  <div className="flex flex-wrap gap-1">
                    {config.actions.map((action) => {
                      const cell = effectiveCell(config, role.id, action, resource);
                      const inherited = cell.granted && !cell.direct;
                      return (
                        <button
                          key={action}
                          type="button"
                          aria-pressed={cell.granted}
                          disabled={inherited}
                          onClick={() => api.setGrant(role.id, resource, action, !cell.direct)}
                          title={inherited ? `Inherited from ${cell.inheritedFrom}` : `${cell.direct ? 'Revoke' : 'Grant'} ${action}`}
                          aria-label={`${role.id} ${action} ${resource}${inherited ? ` inherited from ${cell.inheritedFrom}` : ''}`}
                          className={cn(
                            'focus-ring h-6 rounded px-1.5 font-mono text-[11px] transition-colors',
                            cell.direct && 'bg-primary text-primary-foreground hover:opacity-90',
                            inherited && 'cursor-default border border-dashed border-foreground/50 bg-muted text-foreground',
                            !cell.granted && 'border border-border text-muted-foreground/80 hover:border-border-strong hover:text-foreground',
                          )}
                        >
                          {action}
                        </button>
                      );
                    })}
                  </div>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
