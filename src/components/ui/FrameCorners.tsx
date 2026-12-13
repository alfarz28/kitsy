import { cn } from '@/lib/cn';

/**
 * Kitsy's identity motif: four corner ticks marking a "live" area (the same L shape as the logo mark).
 * Used only around surfaces that render real, interactive output.
 */
export function FrameCorners({ className }: { className?: string }) {
  const tick = 'pointer-events-none absolute h-2.5 w-2.5 border-foreground/70';
  return (
    <span aria-hidden className={cn('pointer-events-none absolute inset-0', className)}>
      <span className={cn(tick, '-left-px -top-px border-l border-t')} />
      <span className={cn(tick, '-right-px -top-px border-r border-t')} />
      <span className={cn(tick, '-bottom-px -left-px border-b border-l')} />
      <span className={cn(tick, '-bottom-px -right-px border-b border-r')} />
    </span>
  );
}
