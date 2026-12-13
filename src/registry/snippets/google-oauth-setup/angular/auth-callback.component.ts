import { ChangeDetectionStrategy, Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '../environments/environment';
import { GoogleSignInButtonComponent } from './google-sign-in-button.component';

const MESSAGES: Record<string, string> = {
  access_denied: 'Google sign-in was cancelled.',
  invalid_state: 'The sign-in link expired. Please try again.',
  sign_in_failed: 'We could not sign you in with Google.',
};

/** Route: { path: 'auth/callback', component: AuthCallbackComponent } */
@Component({
  selector: 'app-auth-callback',
  standalone: true,
  imports: [GoogleSignInButtonComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (error(); as message) {
      <div role="alert">
        <p>{{ message }}</p>
        <app-google-sign-in-button />
      </div>
    } @else {
      <p role="status">Finishing sign-in...</p>
    }
  `,
})
export class AuthCallbackComponent implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly error = signal<string | null>(null);

  async ngOnInit(): Promise<void> {
    const param = this.route.snapshot.queryParamMap.get('error');
    if (param) {
      this.error.set(MESSAGES[param] ?? MESSAGES['sign_in_failed']);
      return;
    }
    try {
      await firstValueFrom(this.http.get(`${environment.apiUrl}/api/auth/me`, { withCredentials: true }));
      await this.router.navigateByUrl('/', { replaceUrl: true });
    } catch {
      this.error.set(MESSAGES['sign_in_failed']);
    }
  }
}
