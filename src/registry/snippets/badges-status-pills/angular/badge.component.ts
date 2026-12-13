import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'destructive';
export type BadgeVariant = 'subtle' | 'solid' | 'outline';

const PALETTE: Record<Tone, Record<BadgeVariant, string> & { dot: string }> = {
  neutral: { subtle: 'bg-zinc-100 text-zinc-700', solid: 'bg-zinc-900 text-white', outline: 'border-zinc-300 text-zinc-700', dot: 'bg-zinc-500' },
  info: { subtle: 'bg-blue-50 text-blue-700', solid: 'bg-blue-600 text-white', outline: 'border-blue-300 text-blue-700', dot: 'bg-blue-500' },
  success: { subtle: 'bg-emerald-50 text-emerald-700', solid: 'bg-emerald-600 text-white', outline: 'border-emerald-300 text-emerald-700', dot: 'bg-emerald-500' },
  warning: { subtle: 'bg-amber-50 text-amber-800', solid: 'bg-amber-500 text-amber-950', outline: 'border-amber-300 text-amber-800', dot: 'bg-amber-500' },
  destructive: { subtle: 'bg-red-50 text-red-700', solid: 'bg-red-600 text-white', outline: 'border-red-300 text-red-700', dot: 'bg-red-500' },
};

/** <app-badge tone="success" dot>Ready</app-badge> */
@Component({
  selector: 'app-badge',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()' },
  template: `
    @if (dot() || live()) {
      <span class="relative flex h-1.5 w-1.5" aria-hidden="true">
        @if (live()) {
          <span class="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 motion-reduce:animate-none" [class]="dotClass()"></span>
        }
        <span class="relative inline-flex h-1.5 w-1.5 rounded-full" [class]="dotClass()"></span>
      </span>
    }
    <ng-content />
  `,
})
export class BadgeComponent {
  readonly tone = input<Tone>('neutral');
  readonly variant = input<BadgeVariant>('subtle');
  readonly size = input<'sm' | 'md'>('md');
  readonly dot = input(false, { transform: (v: boolean | '') => v === '' || v });
  readonly live = input(false, { transform: (v: boolean | '') => v === '' || v });

  protected readonly dotClass = computed(() => (this.variant() === 'solid' ? 'bg-current' : PALETTE[this.tone()].dot));
  protected readonly classes = computed(() =>
    [
      'inline-flex items-center gap-1.5 rounded-md border font-medium',
      this.variant() === 'outline' ? 'bg-transparent' : 'border-transparent',
      PALETTE[this.tone()][this.variant()],
      this.size() === 'sm' ? 'px-1.5 text-[11px] leading-5' : 'px-2 py-0.5 text-xs',
    ].join(' '),
  );
}
