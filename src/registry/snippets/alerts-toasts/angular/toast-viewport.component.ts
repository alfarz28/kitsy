import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ToastService } from './toast.service';

/** Add <app-toast-viewport /> once to the root component template. */
@Component({
  selector: 'app-toast-viewport',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <ol aria-label="Notifications" class="fixed bottom-4 right-4 z-50 flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2">
      @for (t of toasts.toasts(); track t.id) {
        <li
          [attr.role]="t.tone === 'error' ? 'alert' : 'status'"
          class="flex gap-3 rounded-lg border border-zinc-200 bg-white p-4 text-sm shadow-lg"
          (mouseenter)="toasts.hold(t.id)"
          (mouseleave)="toasts.release(t.id)"
          (focusin)="toasts.hold(t.id)"
          (focusout)="toasts.release(t.id)"
        >
          <span class="mt-1.5 h-2 w-2 shrink-0 rounded-full" [class]="dot[t.tone]" aria-hidden="true"></span>
          <div class="flex-1">
            <p class="font-medium">{{ t.title }}</p>
            @if (t.description) {
              <p class="mt-0.5 text-zinc-500">{{ t.description }}</p>
            }
          </div>
          <button type="button" class="h-6 w-6 rounded text-zinc-400 hover:text-zinc-900" aria-label="Dismiss notification" (click)="toasts.dismiss(t.id)">✕</button>
        </li>
      }
    </ol>
  `,
})
export class ToastViewportComponent {
  protected readonly toasts = inject(ToastService);
  protected readonly dot = { info: 'bg-blue-500', success: 'bg-emerald-500', warning: 'bg-amber-500', error: 'bg-red-500' } as const;
}
