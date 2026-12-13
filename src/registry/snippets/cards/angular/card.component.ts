import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * <app-card title="Production domain" description="Served by the latest deploy">
 *   <p>app.example.com</p>
 *   <a card-footer href="/settings/domains">Manage domains</a>
 * </app-card>
 */
@Component({
  selector: 'app-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900' },
  template: `
    @if (title()) {
      <div class="flex items-start justify-between gap-4 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
        <div>
          <h3 class="text-sm font-semibold">{{ title() }}</h3>
          @if (description()) {
            <p class="mt-0.5 text-sm text-zinc-500">{{ description() }}</p>
          }
        </div>
        <ng-content select="[card-action]" />
      </div>
    }
    <div class="px-5 py-4"><ng-content /></div>
    <div class="flex items-center justify-end gap-2 border-t border-zinc-200 bg-zinc-50 px-5 py-3 empty:hidden dark:border-zinc-800 dark:bg-zinc-950/40">
      <ng-content select="[card-footer]" />
    </div>
  `,
})
export class CardComponent {
  readonly title = input<string>();
  readonly description = input<string>();
}
