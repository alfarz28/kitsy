import { useState } from 'react';
import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { PButton, str } from '../kit';

const SAMPLE = [
  { label: 'Monthly recurring revenue', value: '$12,480', delta: 8.2 },
  { label: 'Active workspaces', value: '342', delta: 3.4 },
  { label: 'Churned accounts', value: '9', delta: -1.8 },
];

export function CardsPreview({ values }: PreviewProps) {
  const variant = str(values, 'variant', 'metric');
  const compact = str(values, 'density', 'comfortable') === 'compact';
  const pad = compact ? 'p-3.5' : 'p-5';
  const [plan, setPlan] = useState('team');
  const [domain, setDomain] = useState<'active' | 'editing' | 'removed'>('active');

  if (variant === 'metric') {
    return (
      <div className="grid w-full max-w-3xl gap-3 @lg:grid-cols-3">
        {SAMPLE.map((m) => {
          const up = m.delta >= 0;
          return (
            <div key={m.label} className={cn('rounded-lg border border-border bg-surface', pad)}>
              <p className="text-sm text-muted-foreground">{m.label}</p>
              <p className={cn('font-semibold tabular-nums tracking-tight', compact ? 'mt-1 text-xl' : 'mt-2 text-2xl')}>{m.value}</p>
              <p className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                <span className={cn('inline-flex items-center gap-1 rounded px-1.5 py-0.5 font-medium tabular-nums', up ? 'bg-success-bg text-success' : 'bg-danger-bg text-danger')}>
                  <span aria-hidden>{up ? '▲' : '▼'}</span>
                  <span className="sr-only">{up ? 'Up' : 'Down'}</span>
                  {Math.abs(m.delta).toFixed(1)}%
                </span>
                vs last month
              </p>
            </div>
          );
        })}
        <p className="text-center text-[11px] text-muted-foreground @lg:col-span-3">Sample values for layout only.</p>
      </div>
    );
  }

  if (variant === 'interactive') {
    const options = [
      { value: 'hobby', title: 'Hobby', description: 'One workspace for side projects.' },
      { value: 'team', title: 'Team', description: 'Shared workspaces, roles and audit log.' },
      { value: 'enterprise', title: 'Enterprise', description: 'SSO, custom contracts, dedicated support.' },
    ];
    return (
      <fieldset className="grid w-full max-w-md gap-2">
        <legend className="mb-2 text-sm font-medium">Choose a plan</legend>
        {options.map((o) => (
          <label
            key={o.value}
            className={cn(
              'flex cursor-pointer gap-3 rounded-lg border transition-colors has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-background',
              compact ? 'p-3' : 'p-4',
              plan === o.value ? 'border-foreground bg-surface-subtle' : 'border-border hover:border-border-strong',
            )}
          >
            <input type="radio" name="plan-preview" value={o.value} checked={plan === o.value} onChange={() => setPlan(o.value)} className="mt-0.5 h-4 w-4 accent-[var(--fg)] focus-visible:outline-none" />
            <span>
              <span className="block text-sm font-medium">{o.title}</span>
              <span className="mt-0.5 block text-sm text-muted-foreground">{o.description}</span>
            </span>
          </label>
        ))}
        <p className="mt-1 text-xs text-muted-foreground" aria-live="polite">Selected: {plan}</p>
      </fieldset>
    );
  }

  return (
    <div className="w-full max-w-md rounded-lg border border-border bg-surface">
      <div className={cn('flex items-start justify-between gap-4 border-b border-border', compact ? 'px-4 py-3' : 'px-5 py-4')}>
        <div>
          <h3 className="text-sm font-semibold">Production domain</h3>
          <p className="mt-0.5 text-sm text-muted-foreground">Requests here are served by the latest deploy.</p>
        </div>
        <span className="rounded bg-success-bg px-1.5 py-0.5 font-mono text-[11px] text-success">Valid</span>
      </div>
      <div className={compact ? 'px-4 py-3' : 'px-5 py-4'}>
        <p className={cn('font-mono text-sm', domain === 'removed' && 'text-muted-foreground line-through')}>app.example.com</p>
        {domain !== 'active' && (
          <p className="mt-1 text-xs text-muted-foreground" role="status">
            {domain === 'removed' ? 'Domain removed. Requests now return 404.' : 'Edit mode: the real form would open here.'}
          </p>
        )}
      </div>
      <div className={cn('flex justify-end gap-2 rounded-b-lg border-t border-border bg-surface-subtle', compact ? 'px-4 py-2.5' : 'px-5 py-3')}>
        <PButton variant="ghost" size="sm" onClick={() => setDomain(domain === 'removed' ? 'active' : 'removed')}>{domain === 'removed' ? 'Undo' : 'Remove'}</PButton>
        <PButton variant="outline" size="sm" disabled={domain === 'removed'} onClick={() => setDomain(domain === 'editing' ? 'active' : 'editing')}>{domain === 'editing' ? 'Done' : 'Edit domain'}</PButton>
      </div>
    </div>
  );
}
