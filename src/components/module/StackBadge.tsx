import { getStack } from '@/registry/stacks';
import type { StackId } from '@/registry/types';
import { cn } from '@/lib/cn';
import { StackIcon } from './StackIcon';

export { StackIcon };

export function StackBadge({ stack, short, className }: { stack: StackId; short?: boolean; className?: string }) {
  const meta = getStack(stack);
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-md border border-border px-1.5 py-0.5 font-mono text-[11px] leading-4 tracking-tight text-muted-foreground',
        className,
      )}
    >
      <StackIcon stack={stack} size={12} />
      {short ? meta.shortLabel : meta.label}
    </span>
  );
}
