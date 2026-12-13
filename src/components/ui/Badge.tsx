import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/cn';

type Tone = 'neutral' | 'outline' | 'success' | 'danger' | 'warning' | 'info';

const TONES: Record<Tone, string> = {
  neutral: 'bg-muted text-muted-foreground border-transparent',
  outline: 'border-border text-muted-foreground',
  success: 'bg-success-bg text-success border-transparent',
  danger: 'bg-danger-bg text-danger border-transparent',
  warning: 'bg-warning-bg text-warning border-transparent',
  info: 'bg-info-bg text-info border-transparent',
};

export function Badge({ tone = 'neutral', className, ...props }: HTMLAttributes<HTMLSpanElement> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-md border px-1.5 py-0.5 font-mono text-[11px] leading-4 tracking-tight',
        TONES[tone],
        className,
      )}
      {...props}
    />
  );
}
