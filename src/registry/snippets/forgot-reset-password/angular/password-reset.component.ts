import { Component, DestroyRef, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-password-reset',
  standalone: true,
  imports: [FormsModule, RouterLink],
  template: `
    <main id="main" class="reset">
      @if (token) {
        <form class="form" (ngSubmit)="reset()">
          <h1>Choose a new password</h1>
          @if (error()) { <p role="alert" class="alert">{{ error() }}</p> }
          <label for="password">New password</label>
          <input id="password" name="password" type="password" autocomplete="new-password" [(ngModel)]="password" />
          <label for="confirm">Confirm password</label>
          <input id="confirm" name="confirm" type="password" autocomplete="new-password" [(ngModel)]="confirm" />
          <button type="submit" class="primary" [disabled]="pending()">{{ pending() ? 'Saving...' : 'Update password' }}</button>
        </form>
      } @else if (sentTo()) {
        <div role="status">
          <h1>Check your email</h1>
          <p class="muted">If an account exists for <strong>{{ sentTo() }}</strong>, a reset link is on its way.</p>
          <button type="button" class="outline" [disabled]="cooldown() > 0 || pending()" (click)="requestLink()">
            {{ cooldown() > 0 ? 'Resend in ' + cooldown() + 's' : 'Resend link' }}
          </button>
        </div>
      } @else {
        <form class="form" (ngSubmit)="requestLink()">
          <h1>Reset your password</h1>
          <label for="email">Email</label>
          <input id="email" name="email" type="email" autocomplete="email" required [(ngModel)]="email" />
          <button type="submit" class="primary" [disabled]="pending()">{{ pending() ? 'Sending...' : 'Send reset link' }}</button>
          <a routerLink="/login" class="back">Back to sign in</a>
        </form>
      }
    </main>
  `,
  styles: [`
    .reset { max-width: 24rem; margin: 12vh auto; padding: 0 1.5rem; }
    h1 { margin: 0 0 .25rem; font-size: 1.5rem; }
    .muted { color: #71717a; font-size: .875rem; }
    .form { display: grid; gap: .5rem; }
    label { margin-top: .5rem; font-size: .875rem; font-weight: 500; }
    input { height: 2.5rem; padding: 0 .75rem; border: 1px solid #e4e4e7; border-radius: .375rem; font: inherit; }
    .alert { padding: .5rem .75rem; border-radius: .375rem; background: #fef2f2; color: #b91c1c; font-size: .875rem; }
    .primary, .outline { height: 2.75rem; margin-top: .75rem; padding: 0 1rem; border-radius: .375rem; font-weight: 500; cursor: pointer; }
    .primary { border: 0; background: #18181b; color: #fff; }
    .outline { border: 1px solid #e4e4e7; background: none; }
    .back { margin-top: .5rem; text-align: center; font-size: .875rem; color: #71717a; }
  `],
})
export class PasswordResetComponent {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);
  readonly token = inject(ActivatedRoute).snapshot.queryParamMap.get('token');

  email = '';
  password = '';
  confirm = '';
  readonly sentTo = signal<string | null>(null);
  readonly cooldown = signal(0);
  readonly pending = signal(false);
  readonly error = signal<string | null>(null);
  private timer?: ReturnType<typeof setInterval>;

  constructor() {
    inject(DestroyRef).onDestroy(() => clearInterval(this.timer));
  }

  requestLink() {
    this.pending.set(true);
    const email = this.email.trim();
    this.http
      .post('/api/auth/forgot-password', { email })
      .pipe(finalize(() => this.pending.set(false)))
      .subscribe(() => {
        this.sentTo.set(email);
        this.cooldown.set(30);
        clearInterval(this.timer);
        this.timer = setInterval(() => {
          this.cooldown.update((c) => c - 1);
          if (this.cooldown() <= 0) clearInterval(this.timer);
        }, 1000);
      });
  }

  reset() {
    if (this.password.length < 8) return this.error.set('Use at least 8 characters.');
    if (this.password !== this.confirm) return this.error.set('Passwords do not match.');
    this.pending.set(true);
    this.error.set(null);
    this.http
      .post('/api/auth/reset-password', { token: this.token, password: this.password })
      .pipe(finalize(() => this.pending.set(false)))
      .subscribe({
        next: () => this.router.navigate(['/login'], { queryParams: { reset: 1 } }),
        error: () => this.error.set('This link has expired. Request a new one.'),
      });
  }
}
