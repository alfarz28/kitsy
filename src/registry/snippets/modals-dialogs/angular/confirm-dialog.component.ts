import { ChangeDetectionStrategy, Component, ElementRef, computed, effect, input, model, output, signal, viewChild } from '@angular/core';

let uid = 0;

/**
 * <app-confirm-dialog [(open)]="deleteOpen" title="Delete project?" confirmLabel="Delete"
 *   description="This cannot be undone." confirmPhrase="acme-web" (confirmed)="delete()" />
 */
@Component({
  selector: 'app-confirm-dialog',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <dialog
      #dialog
      [attr.aria-labelledby]="id + '-title'"
      [attr.aria-describedby]="id + '-desc'"
      (close)="open.set(false)"
      (click)="onBackdrop($event)"
      class="m-auto w-[min(440px,calc(100vw-2rem))] rounded-xl border border-zinc-200 bg-white p-0 shadow-2xl backdrop:bg-black/40 dark:border-zinc-800 dark:bg-zinc-900"
    >
      <div class="p-6">
        <h2 [id]="id + '-title'" class="text-base font-semibold">{{ title() }}</h2>
        <p [id]="id + '-desc'" class="mt-1.5 text-sm text-zinc-500">{{ description() }}</p>
        @if (confirmPhrase()) {
          <label class="mt-4 grid gap-1.5 text-sm">
            <span>Type <code class="font-semibold">{{ confirmPhrase() }}</code> to confirm</span>
            <input autocomplete="off" [value]="typed()" (input)="typed.set($any($event.target).value)" class="h-9 rounded-md border border-zinc-200 px-3 font-mono" />
          </label>
        }
      </div>
      <div class="flex justify-end gap-2 border-t border-zinc-200 px-6 py-4 dark:border-zinc-800">
        <button type="button" autofocus (click)="open.set(false)" class="h-9 rounded-md border border-zinc-200 px-4 text-sm font-medium">Cancel</button>
        <button type="button" [disabled]="!canConfirm()" (click)="confirm()" class="h-9 rounded-md bg-red-600 px-4 text-sm font-medium text-white disabled:opacity-50">
          {{ confirmLabel() }}
        </button>
      </div>
    </dialog>
  `,
})
export class ConfirmDialogComponent {
  readonly open = model(false);
  readonly title = input.required<string>();
  readonly description = input('');
  readonly confirmLabel = input('Confirm');
  readonly confirmPhrase = input<string | null>(null);
  readonly confirmed = output<void>();

  protected readonly id = `confirm-dialog-${uid++}`;
  protected readonly typed = signal('');
  protected readonly canConfirm = computed(() => !this.confirmPhrase() || this.typed() === this.confirmPhrase());
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  constructor() {
    effect(() => {
      const el = this.dialog().nativeElement;
      if (this.open() && !el.open) el.showModal();
      if (!this.open() && el.open) el.close();
      if (!this.open()) this.typed.set('');
    });
  }

  protected onBackdrop(event: MouseEvent): void {
    if (event.target === this.dialog().nativeElement) this.open.set(false);
  }

  protected confirm(): void {
    if (!this.canConfirm()) return;
    this.confirmed.emit();
    this.open.set(false);
  }
}
