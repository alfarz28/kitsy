import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { bool, str } from '../kit';

const PRESET: Record<string, string> = {
  solid: 'bg-surface border border-border',
  subtle: 'bg-surface-subtle border border-border',
  glass: 'border border-foreground/10 bg-background/60 backdrop-blur-md backdrop-saturate-150',
};

export function SurfaceGlassRingsPreview({ values }: PreviewProps) {
  const surface = str(values, 'surface', 'glass');
  const focusDemo = bool(values, 'focusDemo');

  return (
    <div className="relative w-full max-w-md overflow-hidden rounded-xl border border-border">
      <div aria-hidden className="absolute inset-0 grid grid-cols-6">
        {['bg-sky-500/40', 'bg-amber-400/50', 'bg-emerald-500/40', 'bg-rose-500/40', 'bg-indigo-500/40', 'bg-foreground/20'].map((c, i) => (
          <span key={i} className={cn(c, i % 2 ? 'translate-y-10' : '-translate-y-6', 'm-2 rounded-full blur-[2px]')} />
        ))}
      </div>
      <div className="relative p-6 @md:p-8">
        <div className={cn('rounded-xl p-5 transition-colors', PRESET[surface])}>
          <p className="font-mono text-[11px] text-muted-foreground">--{surface === 'glass' ? 'glass-bg' : surface === 'subtle' ? 'surface-subtle' : 'surface'}</p>
          <p className="mt-1.5 text-base font-semibold">Deploy preview ready</p>
          <p className="mt-1 text-sm text-muted-foreground">Text stays on semantic tokens, so contrast holds on every preset.</p>
          <div className="mt-4 flex gap-2">
            <button type="button" className={cn('h-8 rounded-md bg-primary px-3 text-[13px] font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background', focusDemo && 'ring-2 ring-accent ring-offset-2 ring-offset-background')}>
              Open preview
            </button>
            <button type="button" className="h-8 rounded-md border border-border px-3 text-[13px] font-medium outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-background">
              Copy link
            </button>
          </div>
        </div>
        <p className="mt-3 text-center text-xs text-muted-foreground">{focusDemo ? 'Ring pinned on the first button for inspection. Tab shows the live one.' : 'Press Tab to see the keyboard-only focus ring.'}</p>
      </div>
    </div>
  );
}
