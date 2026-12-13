import { useState } from 'react';
import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { str } from '../kit';

interface Field {
  name: string;
  type: string;
  key?: 'pk' | 'fk' | 'uq';
}

interface Entity {
  name: string;
  note: string;
  fields: Field[];
  multiOnly?: boolean;
}

interface Relation {
  from: string;
  field: string;
  to: string;
  kind: 'n:1' | 'self';
  multiOnly?: boolean;
}

const ENTITIES: Entity[] = [
  { name: 'User', note: 'A person who can sign in.', fields: [{ name: 'id', type: 'String', key: 'pk' }, { name: 'email', type: 'String', key: 'uq' }, { name: 'name', type: 'String?' }] },
  { name: 'Workspace', note: 'A tenant. Every check runs inside one.', multiOnly: true, fields: [{ name: 'id', type: 'String', key: 'pk' }, { name: 'slug', type: 'String', key: 'uq' }, { name: 'name', type: 'String' }] },
  { name: 'Membership', note: 'One role per user per workspace.', fields: [{ name: 'id', type: 'String', key: 'pk' }, { name: 'userId', type: 'String', key: 'fk' }, { name: 'workspaceId', type: 'String', key: 'fk' }, { name: 'roleId', type: 'String', key: 'fk' }] },
  { name: 'Role', note: 'Built-in (workspaceId null) or custom; may inherit.', fields: [{ name: 'id', type: 'String', key: 'pk' }, { name: 'key', type: 'String' }, { name: 'workspaceId', type: 'String?', key: 'fk' }, { name: 'parentId', type: 'String?', key: 'fk' }] },
  { name: 'RolePermission', note: 'Join table: direct grants only.', fields: [{ name: 'roleId', type: 'String', key: 'pk' }, { name: 'permissionId', type: 'String', key: 'pk' }] },
  { name: 'Permission', note: 'A resource:action pair.', fields: [{ name: 'id', type: 'String', key: 'pk' }, { name: 'resource', type: 'String', key: 'uq' }, { name: 'action', type: 'String', key: 'uq' }] },
];

const RELATIONS: Relation[] = [
  { from: 'Membership', field: 'userId', to: 'User', kind: 'n:1' },
  { from: 'Membership', field: 'workspaceId', to: 'Workspace', kind: 'n:1', multiOnly: true },
  { from: 'Membership', field: 'roleId', to: 'Role', kind: 'n:1' },
  { from: 'Role', field: 'workspaceId', to: 'Workspace', kind: 'n:1', multiOnly: true },
  { from: 'Role', field: 'parentId', to: 'Role', kind: 'self' },
  { from: 'RolePermission', field: 'roleId', to: 'Role', kind: 'n:1' },
  { from: 'RolePermission', field: 'permissionId', to: 'Permission', kind: 'n:1' },
];

const KEY_STYLE: Record<NonNullable<Field['key']>, string> = {
  pk: 'bg-foreground text-background',
  fk: 'bg-info-bg text-info',
  uq: 'bg-muted text-muted-foreground',
};

export function RbacDatabaseSchemaPreview({ values }: PreviewProps) {
  const multi = str(values, 'tenancy', 'multi') === 'multi';
  const [selected, setSelected] = useState<string | null>('Membership');

  const entities = ENTITIES.filter((e) => multi || !e.multiOnly).map((e) => ({
    ...e,
    fields: multi ? e.fields : e.fields.filter((f) => f.name !== 'workspaceId'),
  }));
  const relations = RELATIONS.filter((r) => multi || !r.multiOnly);
  const related = new Set(selected ? relations.filter((r) => r.from === selected || r.to === selected).flatMap((r) => [r.from, r.to]) : []);

  return (
    <div className="w-full max-w-3xl space-y-4">
      <div className="grid gap-3 @md:grid-cols-2 @2xl:grid-cols-3">
        {entities.map((e) => {
          const isSel = selected === e.name;
          const isRel = !isSel && related.has(e.name);
          return (
            <button
              key={e.name}
              type="button"
              onClick={() => setSelected(isSel ? null : e.name)}
              aria-pressed={isSel}
              className={cn(
                'focus-ring rounded-lg border bg-surface text-left transition-[opacity,border-color]',
                isSel ? 'border-foreground ring-1 ring-foreground' : isRel ? 'border-border-strong' : 'border-border',
                selected && !isSel && !isRel && 'opacity-50',
              )}
            >
              <div className="flex items-center justify-between border-b border-border px-3 py-2">
                <span className="font-mono text-[13px] font-semibold">{e.name}</span>
                {e.multiOnly && <span className="rounded bg-muted px-1.5 text-[10px] text-muted-foreground">tenant</span>}
              </div>
              <ul className="space-y-0.5 px-3 py-2 font-mono text-[12px]">
                {e.fields.map((f) => (
                  <li key={f.name} className="flex items-center gap-2">
                    <span className="min-w-0 flex-1 truncate">{f.name}</span>
                    <span className="text-muted-foreground">{f.type}</span>
                    {f.key && <span className={cn('rounded px-1 text-[9px] font-semibold uppercase', KEY_STYLE[f.key])}>{f.key}</span>}
                  </li>
                ))}
              </ul>
              <p className="border-t border-border px-3 py-1.5 text-[11px] text-muted-foreground">{e.note}</p>
            </button>
          );
        })}
      </div>

      <div className="rounded-lg border border-border bg-code-bg p-3 font-mono text-[12px]" aria-live="polite">
        <p className="mb-1.5 text-muted-foreground">{selected ? `Relations of ${selected}` : 'All relations'} ({multi ? 'multi-tenant' : 'single tenant'})</p>
        <ul className="space-y-0.5">
          {relations
            .filter((r) => !selected || r.from === selected || r.to === selected)
            .map((r) => (
              <li key={`${r.from}.${r.field}`}>
                {r.from}.<span className="text-info">{r.field}</span> → {r.to}.id{' '}
                <span className="text-muted-foreground">{r.kind === 'self' ? '(inheritance, self relation)' : `(${r.kind})`}</span>
              </li>
            ))}
        </ul>
        {!multi && <p className="mt-2 text-muted-foreground">Single tenant: Membership becomes User.roleId in practice; Workspace is dropped.</p>}
      </div>
    </div>
  );
}
