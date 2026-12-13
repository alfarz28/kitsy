import { ChangeDetectionStrategy, Component, input, model, signal } from '@angular/core';

let nextId = 0;

/** <app-password-field label="Password" [(value)]="password" [error]="passwordError()" /> */
@Component({
  selector: 'app-password-field',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="grid gap-1.5">
      <label [for]="id" class="text-sm font-medium">{{ label() }}</label>
      <div class="relative">
        <input
          [id]="id"
          [type]="visible() ? 'text' : 'password'"
          [value]="value()"
          (input)="value.set($any($event.target).value)"
          [disabled]="disabled()"
          [attr.autocomplete]="autocomplete()"
          [attr.aria-invalid]="error() ? true : null"
          [attr.aria-describedby]="error() ? id + '-error' : null"
          class="h-9 w-full rounded-md border border-zinc-200 bg-white px-3 pr-16 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 disabled:opacity-50 aria-[invalid=true]:border-red-500 dark:border-zinc-800 dark:bg-zinc-950"
        />
        <button
          type="button"
          class="absolute inset-y-0 right-0 px-3 text-xs font-medium text-zinc-500 hover:text-zinc-900"
          [attr.aria-pressed]="visible()"
          (click)="visible.update((v) => !v)"
        >
          {{ visible() ? 'Hide' : 'Show' }}
        </button>
      </div>
      @if (error()) {
        <p [id]="id + '-error'" class="text-xs text-red-600">{{ error() }}</p>
      }
    </div>
  `,
})
export class PasswordFieldComponent {
  readonly label = input.required<string>();
  readonly error = input<string | null>(null);
  readonly disabled = input(false);
  readonly autocomplete = input<'current-password' | 'new-password'>('current-password');
  readonly value = model('');

  protected readonly id = `password-field-${nextId++}`;
  protected readonly visible = signal(false);
}
