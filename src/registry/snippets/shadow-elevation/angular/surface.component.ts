import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type Elevation = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const ELEVATIONS: Record<Elevation, string> = {
  xs: 'shadow-[0_1px_2px_0_rgb(9_9_11/0.05)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.05)]',
  sm: 'shadow-[0_0_0_1px_rgb(9_9_11/0.06),0_1px_3px_0_rgb(9_9_11/0.08)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_1px_3px_0_rgb(0_0_0/0.5)]',
  md: 'shadow-[0_0_0_1px_rgb(9_9_11/0.06),0_2px_4px_-1px_rgb(9_9_11/0.06),0_6px_16px_-4px_rgb(9_9_11/0.12)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_6px_16px_-4px_rgb(0_0_0/0.6)]',
  lg: 'shadow-[0_0_0_1px_rgb(9_9_11/0.06),0_4px_8px_-2px_rgb(9_9_11/0.08),0_16px_32px_-8px_rgb(9_9_11/0.18)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.08),0_16px_32px_-8px_rgb(0_0_0/0.7)]',
  xl: 'shadow-[0_0_0_1px_rgb(9_9_11/0.06),0_8px_16px_-4px_rgb(9_9_11/0.1),0_32px_64px_-16px_rgb(9_9_11/0.28)] dark:shadow-[0_0_0_1px_rgb(255_255_255/0.1),0_32px_64px_-16px_rgb(0_0_0/0.8)]',
};

/** <app-surface elevation="md" bordered>...</app-surface> */
@Component({
  selector: 'app-surface',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { '[class]': 'classes()' },
  template: '<ng-content />',
})
export class SurfaceComponent {
  readonly elevation = input<Elevation>('sm');
  readonly bordered = input(false, { transform: (v: boolean | '') => v === '' || v });

  protected readonly classes = computed(() =>
    [
      'block rounded-lg bg-white dark:bg-zinc-900',
      this.bordered() ? 'border border-zinc-200 dark:border-zinc-800' : '',
      ELEVATIONS[this.elevation()],
    ].join(' '),
  );
}
