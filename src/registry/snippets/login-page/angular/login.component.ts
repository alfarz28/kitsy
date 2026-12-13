import { Component, inject, signal } from '@angular/core';
import { NonNullableFormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule, RouterLink],
  template: `
    <main id="main" class="login">
      <h1>Sign in</h1>
      <p class="muted">No account? <a routerLink="/signup">Create one</a></p>
      <div class="oauth">
        <a href="/api/auth/github">GitHub</a>
        <a href="/api/auth/google">Google</a>
      </div>
      <form [formGroup]="form" (ngSubmit)="submit()" class="form" novalidate>
        @if (error()) {
          <div role="alert" class="alert">{{ error() }}</div>
        }
        <label for="email">Email</label>
        <input id="email" type="email" formControlName="email" autocomplete="email" [attr.aria-invalid]="invalid('email')" />
        @if (invalid('email')) { <p class="field-error">Enter a valid email address.</p> }
        <div class="row">
          <label for="password">Password</label>
          <a routerLink="/forgot-password" class="small">Forgot password?</a>
        </div>
        <input id="password" type="password" formControlName="password" autocomplete="current-password" [attr.aria-invalid]="invalid('password')" />
        @if (invalid('password')) { <p class="field-error">Enter your password.</p> }
        <label class="check"><input type="checkbox" formControlName="remember" /> Keep me signed in</label>
        <button type="submit" class="primary" [disabled]="pending()">{{ pending() ? 'Signing in...' : 'Sign in' }}</button>
      </form>
    </main>
  `,
  styles: [`
    .login { width: 100%; max-width: 24rem; margin: 10vh auto; padding: 0 1.5rem; }
    h1 { margin: 0; font-size: 1.5rem; }
    .muted { margin: .25rem 0 1.5rem; color: #71717a; font-size: .875rem; }
    .oauth { display: grid; grid-template-columns: 1fr 1fr; gap: .5rem; margin-bottom: 1.5rem; }
    .oauth a { display: flex; align-items: center; justify-content: center; height: 2.5rem; border: 1px solid #e4e4e7; border-radius: .375rem; color: inherit; text-decoration: none; font-weight: 500; }
    .form { display: grid; gap: .5rem; }
    input:not([type='checkbox']) { height: 2.5rem; padding: 0 .75rem; border: 1px solid #e4e4e7; border-radius: .375rem; font: inherit; }
    input[aria-invalid='true'] { border-color: #dc2626; }
    .field-error { margin: 0; color: #b91c1c; font-size: .75rem; }
    .row { display: flex; justify-content: space-between; margin-top: .5rem; }
    .small { font-size: .75rem; color: #71717a; }
    .check { display: flex; gap: .5rem; align-items: center; margin: .5rem 0; font-size: .875rem; }
    .alert { padding: .5rem .75rem; border: 1px solid #fecaca; border-radius: .375rem; background: #fef2f2; color: #b91c1c; font-size: .875rem; }
    .primary { height: 2.75rem; border: 0; border-radius: .375rem; background: #18181b; color: #fff; font-weight: 500; cursor: pointer; }
    .primary:disabled { opacity: .6; cursor: not-allowed; }
  `],
})
export class LoginComponent {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly pending = signal(false);
  readonly error = signal<string | null>(null);
  readonly form = inject(NonNullableFormBuilder).group({
    email: ['', [Validators.required, Validators.email]],
    password: ['', Validators.required],
    remember: [false],
  });

  invalid(name: 'email' | 'password') {
    const c = this.form.controls[name];
    return c.invalid && (c.touched || c.dirty);
  }

  submit() {
    this.form.markAllAsTouched();
    if (this.form.invalid) return;
    this.pending.set(true);
    this.error.set(null);
    this.http
      .post('/api/auth/login', this.form.getRawValue())
      .pipe(finalize(() => this.pending.set(false)))
      .subscribe({
        next: () => this.router.navigateByUrl('/dashboard'),
        error: (e: HttpErrorResponse) =>
          this.error.set(e.status === 401 ? 'Email or password is incorrect.' : 'Something went wrong. Try again.'),
      });
  }
}
