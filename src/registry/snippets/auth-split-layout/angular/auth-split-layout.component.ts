import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

/**
 * Usage:
 * <app-auth-split-layout>
 *   <h1>Sign in</h1> ...form...
 *   <div aside>Panel content</div>
 * </app-auth-split-layout>
 */
@Component({
  selector: 'app-auth-split-layout',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="auth">
      <div class="form-col">
        <a routerLink="/" class="brand">{{ brand() }}</a>
        <main id="main" class="form-area"><ng-content /></main>
        <p class="legal"><a routerLink="/terms">Terms</a> · <a routerLink="/privacy">Privacy</a></p>
      </div>
      <aside class="panel"><ng-content select="[aside]" /></aside>
    </div>
  `,
  styles: [`
    .auth { display: grid; min-height: 100dvh; }
    .form-col { display: flex; flex-direction: column; padding: 2rem 1.5rem; }
    .brand { font-size: .875rem; font-weight: 600; color: inherit; text-decoration: none; }
    .form-area { display: flex; flex: 1; flex-direction: column; justify-content: center; width: 100%; max-width: 24rem; margin: 0 auto; padding: 2.5rem 0; }
    .legal { font-size: .75rem; color: #71717a; }
    .legal a { color: inherit; }
    .panel { display: none; flex-direction: column; justify-content: flex-end; padding: 2.5rem; border-left: 1px solid #e4e4e7; background: #fafafa; }
    .panel:empty { display: none !important; }
    @media (min-width: 1024px) { .auth { grid-template-columns: 1fr 1fr; } .panel { display: flex; } }
  `],
})
export class AuthSplitLayoutComponent {
  readonly brand = input('Acme');
}
