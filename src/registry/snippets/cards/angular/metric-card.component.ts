import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { DecimalPipe } from '@angular/common';

@Component({
  selector: 'app-metric-card',
  imports: [DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900' },
  template: `
    <p class="text-sm text-zinc-500">{{ label() }}</p>
    <p class="mt-2 text-2xl font-semibold tabular-nums tracking-tight">{{ value() }}</p>
    <p class="mt-2 flex items-center gap-2 text-xs text-zinc-500">
      <span
        class="inline-flex items-center rounded px-1.5 py-0.5 font-medium tabular-nums"
        [class]="up() ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'"
      >
        <span aria-hidden="true">{{ up() ? '▲' : '▼' }}</span>
        <span class="sr-only">{{ up() ? 'Up' : 'Down' }}</span>
        &nbsp;{{ absDelta() | number: '1.1-1' }}%
      </span>
      {{ period() }}
    </p>
  `,
})
export class MetricCardComponent {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly delta = input.required<number>();
  readonly period = input('vs last month');

  protected readonly up = computed(() => this.delta() >= 0);
  protected readonly absDelta = computed(() => Math.abs(this.delta()));
}
