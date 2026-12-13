import { STACKS } from '@/registry/stacks';
import type { StackId } from '@/registry/types';
import { cn } from '@/lib/cn';
import { StackIcon } from './StackIcon';

interface StackFilterBarProps {
  value: StackId | null;
  onChange: (stack: StackId | null) => void;
  available?: StackId[];
  className?: string;
}

export function StackFilterBar({ value, onChange, available, className }: StackFilterBarProps) {
  const stacks = available ? STACKS.filter((s) => available.includes(s.id)) : STACKS;
  const pill = 'focus-ring inline-flex h-7 items-center gap-1.5 rounded-md border px-2.5 text-xs font-medium transition-colors';
  return (
    <div role="group" aria-label="Filter by stack" className={cn('flex flex-wrap gap-1.5', className)}>
      <button
        type="button"
        aria-pressed={value === null}
        onClick={() => onChange(null)}
        className={cn(pill, value === null ? 'border-foreground bg-foreground text-background' : 'border-border text-muted-foreground hover:border-border-strong hover:text-foreground')}
      >
        All stacks
      </button>
      {stacks.map((s) => {
        const active = value === s.id;
        return (
          <button
            key={s.id}
            type="button"
            aria-pressed={active}
            onClick={() => onChange(active ? null : s.id)}
            className={cn(pill, active ? 'border-foreground bg-foreground text-background' : 'border-border text-muted-foreground hover:border-border-strong hover:text-foreground')}
          >
            <StackIcon stack={s.id} size={14} />
            {s.label}
          </button>
        );
      })}
    </div>
  );
}
