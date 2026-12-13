import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { Select } from '@/components/ui/Select';
import { cn } from '@/lib/cn';
import { evaluate } from './evaluator';
import type { RbacConfig } from './types';

export function RbacTester({ config }: { config: RbacConfig }) {
  const [role, setRole] = useState(config.roles[config.roles.length - 1]?.id ?? '');
  const [action, setAction] = useState(config.actions[0] ?? '');
  const [resource, setResource] = useState(config.resources[0] ?? '');

  const r = config.roles.some((x) => x.id === role) ? role : config.roles[0].id;
  const a = config.actions.includes(action) ? action : config.actions[0];
  const res = config.resources.includes(resource) ? resource : config.resources[0];
  const result = evaluate(config, r, a, res);

  return (
    <div className="rounded-lg border border-border">
      <div className="flex flex-wrap items-center gap-1.5 border-b border-border px-3 py-3 font-mono text-[13px]">
        <span className="text-muted-foreground">can(</span>
        <Select aria-label="Role" value={r} onChange={setRole} options={config.roles.map((x) => ({ value: x.id, label: x.id }))} className="min-w-[110px]" triggerClassName="font-mono" menuMinWidth={150} />
        <span className="text-muted-foreground">,</span>
        <Select aria-label="Action" value={a} onChange={setAction} options={config.actions.map((x) => ({ value: x, label: x }))} className="min-w-[96px]" triggerClassName="font-mono" menuMinWidth={130} />
        <span className="text-muted-foreground">,</span>
        <Select aria-label="Resource" value={res} onChange={setResource} options={config.resources.map((x) => ({ value: x, label: x }))} className="min-w-[110px]" triggerClassName="font-mono" menuMinWidth={150} />
        <span className="text-muted-foreground">)</span>
      </div>
      <div className="flex flex-col gap-2 px-3 py-3 sm:flex-row sm:items-center" aria-live="polite">
        <span
          className={cn(
            'inline-flex h-7 w-fit shrink-0 items-center gap-1.5 rounded-md px-2 font-mono text-xs font-semibold tracking-wide',
            result.allowed ? 'bg-success-bg text-success' : 'bg-danger-bg text-danger',
          )}
        >
          {result.allowed ? <Check size={13} strokeWidth={2.5} aria-hidden /> : <X size={13} strokeWidth={2.5} aria-hidden />}
          {result.allowed ? 'ALLOWED' : 'DENIED'}
        </span>
        <span className="font-mono text-[12.5px] leading-5 text-muted-foreground">{result.trace}</span>
      </div>
    </div>
  );
}
