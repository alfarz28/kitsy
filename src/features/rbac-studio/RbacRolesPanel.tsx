import { Trash2 } from 'lucide-react';
import { Select } from '@/components/ui/Select';
import { Button } from '@/components/ui/Button';
import { inheritanceChain, validParents } from './evaluator';
import { ChipEditor } from './ChipEditor';
import type { RbacStudioApi } from './useRbacStudio';
import { AddRoleForm } from './AddRoleForm';

export function RbacRolesPanel({ api }: { api: RbacStudioApi }) {
  const { config } = api;
  return (
    <div className="grid gap-6">
      <div>
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium">Roles and inheritance</span>
          <span className="font-mono text-[11px] tabular-nums text-muted-foreground">{config.roles.length}</span>
        </div>
        <ul className="divide-y divide-border rounded-lg border border-border">
          {config.roles.map((role) => {
            const parents = validParents(config, role.id);
            const chain = inheritanceChain(config, role.id);
            return (
              <li key={role.id} className="flex flex-wrap items-center gap-2 px-3 py-2">
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-mono text-[13px] font-medium">{role.id}</span>
                  {chain.length > 1 && <span className="block truncate font-mono text-[11px] text-muted-foreground">{chain.join(' → ')}</span>}
                </span>
                <label className="sr-only" htmlFor={`parent-${role.id}`}>
                  {role.id} inherits from
                </label>
                <Select
                  id={`parent-${role.id}`}
                  value={role.inheritsFrom ?? ''}
                  onChange={(v) => api.setParent(role.id, v || null)}
                  options={[{ value: '', label: 'No parent' }, ...parents.map((p) => ({ value: p, label: `inherits ${p}` }))]}
                  className="w-[150px]"
                  triggerClassName="font-mono"
                  menuMinWidth={170}
                  title="Inherits from"
                />
                <Button
                  variant="ghost"
                  size="icon-sm"
                  onClick={() => api.removeRole(role.id)}
                  disabled={config.roles.length <= 1}
                  aria-label={`Delete role ${role.id}`}
                  title={config.roles.length <= 1 ? 'The last role cannot be deleted' : `Delete ${role.id}`}
                >
                  <Trash2 size={14} aria-hidden />
                </Button>
              </li>
            );
          })}
        </ul>
        <AddRoleForm onAdd={(v) => api.addItem('roles', v)} />
      </div>
      <ChipEditor label="Resources" items={config.resources} placeholder="e.g. invoices" onAdd={(v) => api.addItem('resources', v)} onRemove={api.removeResource} />
      <ChipEditor label="Actions" items={config.actions} placeholder="e.g. approve" onAdd={(v) => api.addItem('actions', v)} onRemove={api.removeAction} />
    </div>
  );
}
