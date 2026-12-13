import { Component, computed, inject, input, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { AbstractControl, NonNullableFormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';

function scorePassword(p: string): number {
  if (p.length < 8) return 0;
  const met = [p.length >= 12, /[a-z]/.test(p) && /[A-Z]/.test(p), /\d/.test(p), /[^A-Za-z0-9]/.test(p)].filter(Boolean).length;
  return Math.max(1, met);
}

function strongPassword(control: AbstractControl<string>): ValidationErrors | null {
  return scorePassword(control.value) >= 2 ? null : { weakPassword: true };
}

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <form [formGroup]="form" (ngSubmit)="submit()" class="form" novalidate>
      @if (error()) { <p role="alert" class="alert">{{ error() }}</p> }
      <label for="name">Full name</label>
      <input id="name" formControlName="name" autocomplete="name" />
      <label for="email">Work email</label>
      <input id="email" type="email" formControlName="email" autocomplete="email" [attr.aria-invalid]="showError('email')" />
      @if (showError('email')) { <p class="field-error">Enter a valid email address.</p> }
      @if (showCompany()) {
        <label for="company">Company <span class="muted">(optional)</span></label>
        <input id="company" formControlName="company" autocomplete="organization" />
      }
      <label for="password">Password</label>
      <input id="password" type="password" formControlName="password" autocomplete="new-password" aria-describedby="password-help" />
      <div class="bars" aria-hidden="true">
        @for (i of [1, 2, 3, 4]; track i) { <span [class.on]="score() >= i" [attr.data-score]="score()"></span> }
      </div>
      <p id="password-help" class="small" aria-live="polite">{{ strengthLabel() }}</p>
      <button type="submit" class="primary" [disabled]="pending()">{{ pending() ? 'Creating account...' : 'Create account' }}</button>
    </form>
  `,
  styles: [`
    .form { display: grid; gap: .5rem; max-width: 24rem; }
    label { margin-top: .5rem; font-size: .875rem; font-weight: 500; }
    input { height: 2.5rem; padding: 0 .75rem; border: 1px solid #e4e4e7; border-radius: .375rem; font: inherit; }
    input[aria-invalid='true'] { border-color: #dc2626; }
    .muted, .small { color: #71717a; font-weight: 400; }
    .small { margin: 0; font-size: .75rem; }
    .field-error { margin: 0; color: #b91c1c; font-size: .75rem; }
    .bars { display: flex; gap: .25rem; }
    .bars span { flex: 1; height: .25rem; border-radius: 999px; background: #e4e4e7; }
    .bars span.on[data-score='1'] { background: #ef4444; } .bars span.on[data-score='2'] { background: #f59e0b; }
    .bars span.on[data-score='3'] { background: #84cc16; } .bars span.on[data-score='4'] { background: #10b981; }
    .alert { padding: .5rem .75rem; border-radius: .375rem; background: #fef2f2; color: #b91c1c; font-size: .875rem; }
    .primary { height: 2.75rem; margin-top: .75rem; border: 0; border-radius: .375rem; background: #18181b; color: #fff; font-weight: 500; cursor: pointer; }
  `],
})
export class RegisterComponent {
  readonly showCompany = input(false);
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly form = inject(NonNullableFormBuilder).group({
    name: ['', Validators.required],
    email: ['', [Validators.required, Validators.email]],
    company: [''],
    password: ['', [Validators.required, strongPassword]],
  });
  readonly pending = signal(false);
  readonly error = signal<string | null>(null);

  private readonly password = toSignal(this.form.controls.password.valueChanges, { initialValue: '' });
  readonly score = computed(() => scorePassword(this.password()));
  readonly strengthLabel = computed(() =>
    this.password() ? ['Too short', 'Weak', 'Fair', 'Good', 'Strong'][this.score()] : 'At least 8 characters.',
  );

  showError(name: 'email') {
    const c = this.form.controls[name];
    return c.invalid && c.touched;
  }

  submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) {
      this.error.set(this.form.controls.password.hasError('weakPassword') ? 'Choose a stronger password.' : 'Check the highlighted fields.');
      return;
    }
    this.pending.set(true);
    this.error.set(null);
    this.http
      .post('/api/auth/register', this.form.getRawValue())
      .pipe(finalize(() => this.pending.set(false)))
      .subscribe({
        next: () => this.router.navigateByUrl('/verify-email'),
        error: (e: HttpErrorResponse) =>
          this.error.set(e.status === 409 ? 'An account with this email already exists.' : 'Could not create the account.'),
      });
  }
}
