import { ChangeDetectionStrategy, Component, ElementRef, computed, input, model, viewChildren } from '@angular/core';

export interface TabItem {
  value: string;
  label: string;
  disabled?: boolean;
}

let uid = 0;

/**
 * <app-tabs label="Settings" [items]="tabs" [(value)]="active" variant="pill" />
 * @switch (active()) { @case ('billing') { <app-billing /> } ... }
 */
@Component({
  selector: 'app-tabs',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div role="tablist" [attr.aria-label]="label()" [class]="listClass()">
      @for (item of items(); track item.value) {
        <button
          #tab
          type="button"
          role="tab"
          [id]="id + '-tab-' + item.value"
          [attr.aria-selected]="item.value === active()"
          [attr.tabindex]="item.value === active() ? 0 : -1"
          [disabled]="item.disabled ?? false"
          [class]="tabClass(item.value === active())"
          (click)="value.set(item.value)"
          (keydown)="onKeydown($event)"
        >
          {{ item.label }}
        </button>
      }
    </div>
  `,
})
export class TabsComponent {
  readonly items = input.required<TabItem[]>();
  readonly label = input.required<string>();
  readonly variant = input<'underline' | 'pill'>('underline');
  readonly fullWidth = input(false);
  readonly value = model<string | null>(null);

  protected readonly id = `tabs-${uid++}`;
  protected readonly active = computed(() => this.value() ?? this.items()[0]?.value);
  private readonly tabs = viewChildren<ElementRef<HTMLButtonElement>>('tab');

  protected readonly listClass = computed(() =>
    (this.variant() === 'pill' ? 'inline-flex gap-1 rounded-lg bg-zinc-100 p-1' : 'flex gap-4 border-b border-zinc-200') + (this.fullWidth() ? ' w-full' : ''),
  );

  protected tabClass(selected: boolean): string {
    const base = 'text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 disabled:opacity-50' + (this.fullWidth() ? ' flex-1' : '');
    if (this.variant() === 'pill') return `${base} rounded-md px-3 py-1.5 ${selected ? 'bg-white text-zinc-950 shadow-sm' : 'text-zinc-500 hover:text-zinc-900'}`;
    return `${base} -mb-px border-b-2 px-1 pb-2.5 pt-1 ${selected ? 'border-zinc-950 text-zinc-950' : 'border-transparent text-zinc-500 hover:text-zinc-900'}`;
  }

  protected onKeydown(event: KeyboardEvent): void {
    const enabled = this.items().filter((i) => !i.disabled);
    const current = enabled.findIndex((i) => i.value === this.active());
    const targets: Record<string, number> = { ArrowRight: current + 1, ArrowLeft: current - 1, Home: 0, End: enabled.length - 1 };
    if (!(event.key in targets)) return;
    event.preventDefault();
    const next = enabled[(targets[event.key] + enabled.length) % enabled.length];
    this.value.set(next.value);
    this.tabs()[this.items().indexOf(next)]?.nativeElement.focus();
  }
}
