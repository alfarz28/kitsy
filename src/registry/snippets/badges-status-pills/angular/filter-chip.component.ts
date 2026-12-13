import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

@Component({
  selector: 'app-filter-chip',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex h-7 items-center gap-1 rounded-md border border-zinc-200 bg-white pl-2.5 pr-1 text-xs font-medium' },
  template: `
    {{ label() }}
    <button
      type="button"
      class="inline-flex h-5 w-5 items-center justify-center rounded text-zinc-500 hover:bg-zinc-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950"
      [attr.aria-label]="'Remove filter ' + label()"
      (click)="remove.emit()"
    >
      <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12" /></svg>
    </button>
  `,
})
export class FilterChipComponent {
  readonly label = input.required<string>();
  readonly remove = output<void>();
}
