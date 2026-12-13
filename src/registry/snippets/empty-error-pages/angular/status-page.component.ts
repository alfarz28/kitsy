import { Component, computed, input, output } from '@angular/core';
import { RouterLink, type Routes } from '@angular/router';

export type StatusKind = 'empty' | 403 | 404 | 500;

const COPY = {
  403: { title: 'You do not have access', description: 'Ask a workspace admin to grant you a role with permission to view this page.' },
  404: { title: 'Page not found', description: 'The link may be broken, or the page may have been moved or deleted.' },
  500: { title: 'Something went wrong', description: 'The error has been logged. Try again, and if it keeps happening contact support.' },
} as const;

@Component({
  selector: 'app-status-page',
  standalone: true,
  imports: [RouterLink],
  template: `
    @if (kind() === 'empty') {
      <div class="empty">
        <h2>{{ copy().title }}</h2>
        <p class="muted">{{ copy().description }}</p>
        <div class="actions"><ng-content select="[action]" /></div>
      </div>
    } @else {
      <main id="main" class="error">
        <p class="code">{{ kind() }}</p>
        <h1>{{ copy().title }}</h1>
        <p class="muted">{{ copy().description }}</p>
        @if (requestId()) { <p class="small">Request ID: <code>{{ requestId() }}</code></p> }
        <div class="actions">
          @if (kind() === 500) { <button type="button" class="primary" (click)="retry.emit()">Try again</button> }
          <a routerLink="/" class="outline">Go to dashboard</a>
        </div>
      </main>
    }
  `,
  styles: [`
    .empty { display: flex; flex-direction: column; align-items: center; padding: 3rem 1.5rem; border: 1px dashed #d4d4d8; border-radius: .75rem; text-align: center; }
    .empty h2 { margin: 0; font-size: 1rem; }
    .error { display: flex; flex-direction: column; justify-content: center; max-width: 28rem; min-height: 70dvh; margin: 0 auto; padding: 0 1.5rem; }
    .code { margin: 0; color: #71717a; font-family: ui-monospace, monospace; font-size: .875rem; }
    h1 { margin: .5rem 0 0; font-size: 1.875rem; }
    .muted, .small { color: #71717a; } .small { font-size: .75rem; }
    .actions { display: flex; gap: .5rem; margin-top: 1.5rem; }
    .primary, .outline { display: inline-flex; align-items: center; height: 2.75rem; padding: 0 1rem; border-radius: .375rem; font-weight: 500; text-decoration: none; cursor: pointer; }
    .primary { border: 0; background: #18181b; color: #fff; }
    .outline { border: 1px solid #e4e4e7; color: inherit; }
  `],
})
export class StatusPageComponent {
  readonly kind = input.required<StatusKind>();
  readonly title = input('');
  readonly description = input('');
  readonly requestId = input<string>();
  readonly retry = output<void>();

  readonly copy = computed(() => {
    const k = this.kind();
    return k === 'empty' ? { title: this.title(), description: this.description() } : COPY[k];
  });
}

/** Route wiring: a forbidden page plus the catch-all 404. Keep '**' last. */
export const statusRoutes: Routes = [
  { path: 'forbidden', component: StatusPageComponent, data: { kind: 403 } },
  { path: '**', component: StatusPageComponent, data: { kind: 404 } },
];
// With withComponentInputBinding() in provideRouter, route data binds to the kind input.
