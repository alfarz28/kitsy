import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X } from 'lucide-react';
import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { clonePresetConfig, RBAC_PRESETS } from '@/features/rbac-studio/presets';
import { effectiveCell, evaluate, inheritanceChain } from '@/features/rbac-studio/evaluator';
import { Select } from '@/components/ui/Select';
import { str } from '../kit';


export function RbacPermissionEnginePreview({ values }: PreviewProps) {
  const presetId = str(values, 'preset', 'saas');
  const config = useMemo(() => clonePresetConfig(RBAC_PRESETS.some((p) => p.id === presetId) ? presetId : 'saas'), [presetId]);

  const [role, setRole] = useState(config.roles[config.roles.length - 1].id);
  const [action, setAction] = useState(config.actions[0]);
  const [resource, setResource] = useState(config.resources[0]);

  useEffect(() => {
    setRole(config.roles[config.roles.length - 1].id);
    setAction(config.actions.includes('update') ? 'update' : config.actions[0]);
    setResource(config.resources[0]);
  }, [config]);

  const r = config.roles.some((x) => x.id === role) ? role : config.roles[0].id;
  const a = config.actions.includes(action) ? action : config.actions[0];
  const res = config.resources.includes(resource) ? resource : config.resources[0];
  const result = evaluate(config, r, a, res);
  const chain = inheritanceChain(config, r);

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div className="rounded-lg border border-border bg-surface">
        <div className="flex flex-wrap items-center gap-1.5 border-b border-border px-3 py-3 font-mono text-[13px]">
          <span className="text-muted-foreground">can(</span>
          <Select aria-label="Role" value={r} onChange={setRole} options={config.roles.map((x) => ({ value: x.id, label: x.id }))} className="min-w-[110px]" triggerClassName="font-mono text-[13px]" menuMinWidth={150} />
          <span className="text-muted-foreground">,</span>
          <Select aria-label="Action" value={a} onChange={setAction} options={config.actions.map((x) => ({ value: x, label: x }))} className="min-w-[96px]" triggerClassName="font-mono text-[13px]" menuMinWidth={130} />
          <span className="text-muted-foreground">,</span>
          <Select aria-label="Resource" value={res} onChange={setResource} options={config.resources.map((x) => ({ value: x, label: x }))} className="min-w-[110px]" triggerClassName="font-mono text-[13px]" menuMinWidth={150} />
          <span className="text-muted-foreground">)</span>
        </div>
        <div className="flex flex-col gap-2 px-3 py-3 @sm:flex-row @sm:items-center" aria-live="polite">
          <span
            className={cn(
              'inline-flex h-7 w-fit shrink-0 items-center gap-1.5 rounded-md px-2 font-mono text-xs font-semibold',
              result.allowed ? 'bg-success-bg text-success' : 'bg-danger-bg text-danger',
            )}
          >
            {result.allowed ? <Check className="h-3.5 w-3.5" aria-hidden /> : <X className="h-3.5 w-3.5" aria-hidden />}
            {result.allowed ? 'true' : 'false'}
          </span>
          <p className="text-sm text-muted-foreground">{result.trace}</p>
        </div>
      </div>

      <div className="rounded-lg border border-border bg-surface">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-3 py-2">
          <p className="text-xs font-medium">
            Effective permissions for <span className="font-mono">{r}</span>
          </p>
          <p className="font-mono text-[11px] text-muted-foreground">chain: {chain.join(' → ')}</p>
        </div>
        <div className="overflow-x-auto scrollbar-thin">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="text-muted-foreground">
                <th scope="col" className="px-3 py-2 font-medium">Resource</th>
                {config.actions.map((x) => <th key={x} scope="col" className="px-2 py-2 text-center font-mono font-medium">{x}</th>)}
              </tr>
            </thead>
            <tbody>
              {config.resources.map((resName) => (
                <tr key={resName} className="border-t border-border">
                  <th scope="row" className="px-3 py-1.5 font-mono font-normal">{resName}</th>
                  {config.actions.map((act) => {
                    const cell = effectiveCell(config, r, act, resName);
                    const selected = resName === res && act === a;
                    return (
                      <td key={act} className="px-1 py-1 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            setResource(resName);
                            setAction(act);
                          }}
                          aria-label={`${act} ${resName}: ${cell.granted ? (cell.direct ? 'granted directly' : `inherited from ${cell.inheritedFrom}`) : 'denied'}`}
                          aria-pressed={selected}
                          className={cn(
                            'focus-ring inline-flex h-7 w-full min-w-9 items-center justify-center rounded',
                            selected && 'ring-1 ring-foreground',
                            cell.granted ? (cell.direct ? 'bg-success-bg text-success' : 'bg-success-bg/50 text-success') : 'text-muted-foreground hover:bg-muted',
                          )}
                        >
                          {cell.granted ? (cell.direct ? '●' : '○') : '·'}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="border-t border-border px-3 py-2 text-[11px] text-muted-foreground">● direct grant · ○ inherited · click a cell to test it</p>
      </div>

      <p className="text-sm text-muted-foreground">
        Edit roles, inheritance and grants, then export code for your stack in{' '}
        <Link to="/studio/rbac" className="focus-ring rounded font-medium text-foreground underline underline-offset-4">
          RBAC Studio
        </Link>
        .
      </p>
    </div>
  );
}
