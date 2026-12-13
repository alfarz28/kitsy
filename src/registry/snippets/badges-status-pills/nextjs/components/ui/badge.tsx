import type { HTMLAttributes } from 'react';
import { X } from 'lucide-react';

export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'destructive';
export type BadgeStyle = 'subtle' | 'solid' | 'outline';

const tones: Record<Tone, Record<BadgeStyle, string> & { dot: string }> = {
  neutral: { subtle: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300', solid: 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900', outline: 'border-zinc-300 text-zinc-700 dark:border-zinc-700 dark:text-zinc-300', dot: 'bg-zinc-500' },
  info: { subtle: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300', solid: 'bg-blue-600 text-white', outline: 'border-blue-300 text-blue-700 dark:border-blue-800 dark:text-blue-300', dot: 'bg-blue-500' },
  success: { subtle: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300', solid: 'bg-emerald-600 text-white', outline: 'border-emerald-300 text-emerald-700 dark:border-emerald-800 dark:text-emerald-300', dot: 'bg-emerald-500' },
  warning: { subtle: 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300', solid: 'bg-amber-500 text-amber-950', outline: 'border-amber-300 text-amber-800 dark:border-amber-800 dark:text-amber-300', dot: 'bg-amber-500' },
  destructive: { subtle: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300', solid: 'bg-red-600 text-white', outline: 'border-red-300 text-red-700 dark:border-red-800 dark:text-red-300', dot: 'bg-red-500' },
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
  variant?: BadgeStyle;
  size?: 'sm' | 'md';
  /** Pulsing dot for live states such as "Building". */
  dot?: boolean | 'live';
}

export function Badge({ tone = 'neutral', variant = 'subtle', size = 'md', dot = false, className = '', children, ...props }: BadgeProps) {
  const t = tones[tone];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-md border font-medium ${variant === 'outline' ? 'bg-transparent' : 'border-transparent'} ${t[variant]} ${size === 'sm' ? 'px-1.5 py-0 text-[11px] leading-5' : 'px-2 py-0.5 text-xs'} ${className}`}
      {...props}
    >
      {dot && (
        <span className="relative flex h-1.5 w-1.5" aria-hidden>
          {dot === 'live' && <span className={`absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 motion-reduce:animate-none ${t.dot}`} />}
          <span className={`relative inline-flex h-1.5 w-1.5 rounded-full ${variant === 'solid' ? 'bg-current' : t.dot}`} />
        </span>
      )}
      {children}
    </span>
  );
}

export function FilterChip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <span className="inline-flex h-7 items-center gap-1 rounded-md border border-zinc-200 bg-white pl-2.5 pr-1 text-xs font-medium dark:border-zinc-800 dark:bg-zinc-900">
      {label}
      <button
        type="button"
        onClick={onRemove}
        aria-label={`Remove filter ${label}`}
        className="inline-flex h-5 w-5 items-center justify-center rounded text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:hover:bg-zinc-800"
      >
        <X className="h-3 w-3" aria-hidden />
      </button>
    </span>
  );
}
