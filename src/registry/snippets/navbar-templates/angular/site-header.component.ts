import { Component, HostListener, inject, input, signal } from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';

@Component({
  selector: 'app-site-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive],
  template: `
    <header class="site-header" [class.is-sticky]="sticky()">
      <div class="bar">
        <a routerLink="/" class="brand">Acme</a>
        <nav aria-label="Primary" class="links">
          @for (l of links; track l.path) {
            <a [routerLink]="l.path" routerLinkActive="is-active" ariaCurrentWhenActive="page">{{ l.label }}</a>
          }
        </nav>
        <div class="actions">
          <a routerLink="/login" class="ghost">Sign in</a>
          <a routerLink="/signup" class="primary">Start free trial</a>
        </div>
        <button
          type="button"
          class="menu-toggle"
          [attr.aria-expanded]="open()"
          aria-controls="mobile-menu"
          [attr.aria-label]="open() ? 'Close menu' : 'Open menu'"
          (click)="open.set(!open())"
        >
          <span aria-hidden="true">{{ open() ? '✕' : '☰' }}</span>
        </button>
      </div>
      @if (open()) {
        <nav id="mobile-menu" aria-label="Mobile" class="mobile">
          @for (l of links; track l.path) {
            <a [routerLink]="l.path">{{ l.label }}</a>
          }
          <a routerLink="/signup" class="primary">Start free trial</a>
        </nav>
      }
    </header>
  `,
  styles: [`
    .site-header { border-bottom: 1px solid #e4e4e7; background: rgb(255 255 255 / 0.85); backdrop-filter: blur(12px); }
    .site-header.is-sticky { position: sticky; top: 0; z-index: 40; }
    .bar { display: flex; align-items: center; gap: 1.5rem; height: 3.5rem; max-width: 72rem; margin: 0 auto; padding: 0 1rem; }
    .brand { font-weight: 600; font-size: .875rem; color: inherit; text-decoration: none; }
    .links, .actions { display: none; gap: 1.25rem; font-size: .875rem; }
    .links a { color: #52525b; text-decoration: none; }
    .links a.is-active, .links a:hover { color: #09090b; }
    .actions { margin-left: auto; gap: .5rem; }
    .ghost, .primary { padding: .375rem .75rem; border-radius: .375rem; font-weight: 500; text-decoration: none; }
    .ghost { color: #52525b; }
    .primary { background: #18181b; color: #fff; }
    .menu-toggle { margin-left: auto; width: 2.75rem; height: 2.75rem; border: 0; background: none; cursor: pointer; }
    .mobile { display: grid; gap: .25rem; padding: .75rem 1rem; border-top: 1px solid #e4e4e7; }
    .mobile a { padding: .625rem .5rem; color: inherit; text-decoration: none; }
    .mobile .primary { text-align: center; color: #fff; }
    @media (min-width: 768px) { .links, .actions { display: flex; } .menu-toggle, .mobile { display: none; } }
  `],
})
export class SiteHeaderComponent {
  readonly sticky = input(true);
  readonly open = signal(false);
  readonly links = [
    { path: '/product', label: 'Product' },
    { path: '/pricing', label: 'Pricing' },
    { path: '/docs', label: 'Docs' },
    { path: '/changelog', label: 'Changelog' },
  ];

  constructor() {
    inject(Router)
      .events.pipe(filter((e) => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => this.open.set(false));
  }

  @HostListener('document:keydown.escape')
  close() {
    this.open.set(false);
  }
}
