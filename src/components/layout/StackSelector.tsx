import { useId } from 'react';
import { useStackPreference } from '@/context/StackPreferenceContext';
import { STACKS, isStackId } from '@/registry/stacks';
import { Select, type SelectOption } from '@/components/ui/Select';
import { StackIcon } from '@/components/module/StackIcon';
import { cn } from '@/lib/cn';

const GROUP_LABEL = { frontend: 'Frontend', core: 'Core', backend: 'Backend' } as const;

const OPTIONS: SelectOption[] = STACKS.map((s) => ({
  value: s.id,
  label: s.label,
  group: GROUP_LABEL[s.group],
  icon: <StackIcon stack={s.id} size={14} />,
}));

export function StackSelector({ className, compact }: { className?: string; compact?: boolean }) {
  const { preferredStack, setPreferredStack } = useStackPreference();
  const id = useId();
  return (
    <div className={cn('flex min-w-0 items-center gap-2', className)}>
      <label htmlFor={id} className={cn('shrink-0 text-xs text-muted-foreground', compact && 'sr-only')}>
        Default stack
      </label>
      <Select
        id={id}
        value={preferredStack}
        onChange={(v) => isStackId(v) && setPreferredStack(v)}
        options={OPTIONS}
        className={compact ? 'w-[136px]' : 'min-w-0 flex-1'}
        menuMinWidth={180}
        title="Default stack for code tabs"
      />
    </div>
  );
}
