import { useId, useRef, useState, type KeyboardEvent } from 'react';
import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { bool, str } from '../kit';

const ITEMS = [
  { value: 'overview', label: 'Overview', body: 'Production is serving the latest commit on main. Preview deployments are created for every pull request.' },
  { value: 'deployments', label: 'Deployments', body: 'Three deployments in the last 24 hours. The most recent build finished without warnings.' },
  { value: 'logs', label: 'Logs', body: 'Runtime logs stream here. Filter by level, route or request ID.' },
  { value: 'settings', label: 'Settings', body: 'Rename the project, change the root directory, or transfer ownership.' },
];

export function TabsPreview({ values }: PreviewProps) {
  const pill = str(values, 'variant', 'underline') === 'pill';
  const full = bool(values, 'fullWidth');
  const [active, setActive] = useState('overview');
  const id = useId();
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    const last = ITEMS.length - 1;
    const map: Record<string, number> = { ArrowRight: i === last ? 0 : i + 1, ArrowLeft: i === 0 ? last : i - 1, Home: 0, End: last };
    if (!(e.key in map)) return;
    e.preventDefault();
    setActive(ITEMS[map[e.key]].value);
    refs.current[map[e.key]]?.focus();
  };

  return (
    <div className="w-full max-w-xl">
      <div role="tablist" aria-label="Project" className={cn(pill ? 'inline-flex gap-1 rounded-lg bg-muted p-1' : 'flex gap-5 border-b border-border', full && 'flex w-full', !pill && 'overflow-x-auto')}>
        {ITEMS.map((item, i) => {
          const selected = item.value === active;
          return (
            <button
              key={item.value}
              ref={(el) => {
                refs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`${id}-tab-${item.value}`}
              aria-selected={selected}
              aria-controls={`${id}-panel-${item.value}`}
              tabIndex={selected ? 0 : -1}
              onClick={() => setActive(item.value)}
              onKeyDown={(e) => onKeyDown(e, i)}
              className={cn(
                'focus-ring whitespace-nowrap text-sm font-medium transition-colors',
                full && 'flex-1',
                pill
                  ? cn('rounded-md px-3 py-1.5', selected ? 'bg-background text-foreground shadow-[0_1px_2px_rgba(0,0,0,0.08)]' : 'text-muted-foreground hover:text-foreground')
                  : cn('-mb-px border-b-2 px-1 pb-2.5 pt-1', selected ? 'border-foreground text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground'),
              )}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {ITEMS.map((item) => (
        <div key={item.value} role="tabpanel" id={`${id}-panel-${item.value}`} aria-labelledby={`${id}-tab-${item.value}`} hidden={item.value !== active} tabIndex={0} className="focus-ring rounded-md pt-4 text-sm leading-6 text-muted-foreground">
          {item.body}
        </div>
      ))}
      <p className="mt-6 text-xs text-muted-foreground">Focus a tab, then use ← → Home End.</p>
    </div>
  );
}
