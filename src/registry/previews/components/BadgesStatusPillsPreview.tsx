import { useState } from 'react';
import { X } from 'lucide-react';
import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { bool, str } from '../kit';

type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'destructive';
const TONES: { tone: Tone; label: string; live?: boolean }[] = [
  { tone: 'neutral', label: 'Queued' },
  { tone: 'info', label: 'Building', live: true },
  { tone: 'success', label: 'Ready' },
  { tone: 'warning', label: 'Canceled' },
  { tone: 'destructive', label: 'Error' },
];
const SUBTLE: Record<Tone, string> = { neutral: 'bg-muted text-muted-foreground', info: 'bg-info-bg text-info', success: 'bg-success-bg text-success', warning: 'bg-warning-bg text-warning', destructive: 'bg-danger-bg text-danger' };
const SOLID: Record<Tone, string> = { neutral: 'bg-foreground text-background', info: 'bg-blue-600 text-white', success: 'bg-emerald-600 text-white', warning: 'bg-amber-500 text-amber-950', destructive: 'bg-red-600 text-white' };
const OUTLINE: Record<Tone, string> = { neutral: 'border-border-strong text-muted-foreground', info: 'border-info/40 text-info', success: 'border-success/40 text-success', warning: 'border-warning/40 text-warning', destructive: 'border-danger/40 text-danger' };
const DOT: Record<Tone, string> = { neutral: 'bg-muted-foreground', info: 'bg-blue-500', success: 'bg-emerald-500', warning: 'bg-amber-500', destructive: 'bg-red-500' };

export function BadgesStatusPillsPreview({ values }: PreviewProps) {
  const style = str(values, 'style', 'subtle');
  const dot = bool(values, 'dot');
  const sm = str(values, 'size', 'md') === 'sm';
  const [filters, setFilters] = useState(['status: ready', 'branch: main', 'region: fra1']);

  return (
    <div className="flex flex-col items-center gap-8">
      <div className="flex flex-wrap justify-center gap-2">
        {TONES.map(({ tone, label, live }) => (
          <span
            key={tone}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-md border font-medium',
              sm ? 'px-1.5 text-[11px] leading-5' : 'px-2 py-0.5 text-xs',
              style === 'outline' ? 'bg-transparent' : 'border-transparent',
              style === 'subtle' ? SUBTLE[tone] : style === 'solid' ? SOLID[tone] : OUTLINE[tone],
            )}
          >
            {dot && (
              <span className="relative flex h-1.5 w-1.5" aria-hidden>
                {live && <span className={cn('absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 motion-reduce:animate-none', style === 'solid' ? 'bg-current' : DOT[tone])} />}
                <span className={cn('relative inline-flex h-1.5 w-1.5 rounded-full', style === 'solid' ? 'bg-current' : DOT[tone])} />
              </span>
            )}
            {label}
          </span>
        ))}
      </div>
      <div className="flex min-h-7 flex-wrap justify-center gap-1.5" aria-label="Active filters">
        {filters.map((f) => (
          <span key={f} className="inline-flex h-7 items-center gap-1 rounded-md border border-border bg-surface pl-2.5 pr-1 text-xs font-medium">
            {f}
            <button type="button" onClick={() => setFilters((all) => all.filter((x) => x !== f))} aria-label={`Remove filter ${f}`} className="focus-ring inline-flex h-5 w-5 items-center justify-center rounded text-muted-foreground hover:bg-muted hover:text-foreground">
              <X size={12} aria-hidden />
            </button>
          </span>
        ))}
        {filters.length === 0 && (
          <button type="button" onClick={() => setFilters(['status: ready', 'branch: main', 'region: fra1'])} className="focus-ring rounded text-xs text-muted-foreground underline underline-offset-4 hover:text-foreground">
            No filters. Restore sample filters
          </button>
        )}
      </div>
    </div>
  );
}
