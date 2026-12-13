import { Component, HostListener, effect, inject, input, model, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { filter } from 'rxjs';

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [FormsModule, RouterLink, RouterLinkActive],
  template: `
    <div class="shell">
      <aside class="sidebar" [class.collapsed]="collapsed()" [class.open]="mobileOpen()" aria-label="Sidebar">
        <label class="workspace" [class.sr-only]="collapsed()">
          <span class="sr-only">Workspace</span>
          <select [(ngModel)]="workspaceId">
            @for (w of workspaces(); track w.id) {
              <option [value]="w.id">{{ w.name }}</option>
            }
          </select>
        </label>
        <nav aria-label="Main">
          @for (item of nav; track item.path) {
            <a [routerLink]="item.path" routerLinkActive="active" ariaCurrentWhenActive="page" [attr.title]="collapsed() ? item.label : null">
              <span [class.sr-only]="collapsed()">{{ item.label }}</span>
              @if (collapsed()) { <span aria-hidden="true">{{ item.label[0] }}</span> }
            </a>
          }
        </nav>
      </aside>
      @if (mobileOpen()) {
        <button class="scrim" type="button" aria-label="Close navigation" (click)="mobileOpen.set(false)"></button>
      }
      <div class="content">
        <header class="topbar">
          <button type="button" class="mobile-toggle" aria-label="Open navigation" (click)="mobileOpen.set(true)">☰</button>
          <button type="button" class="collapse-toggle" [attr.aria-pressed]="collapsed()" [attr.aria-label]="collapsed() ? 'Expand sidebar' : 'Collapse sidebar'" (click)="collapsed.set(!collapsed())">
            {{ collapsed() ? '»' : '«' }}
          </button>
        </header>
        <main id="main"><ng-content /></main>
      </div>
    </div>
  `,
  styles: [`
    .shell { display: flex; min-height: 100dvh; }
    .sidebar { width: 15rem; flex-shrink: 0; border-right: 1px solid #e4e4e7; padding: .75rem; display: none; flex-direction: column; gap: 1rem; }
    .sidebar.collapsed { width: 4rem; }
    .sidebar.open { display: flex; position: fixed; inset: 0 auto 0 0; z-index: 50; width: 18rem; background: #fff; }
    .workspace select { width: 100%; height: 2.25rem; border: 1px solid #e4e4e7; border-radius: .375rem; }
    nav { display: grid; gap: .125rem; }
    nav a { display: flex; align-items: center; height: 2.25rem; padding: 0 .625rem; border-radius: .375rem; color: #52525b; text-decoration: none; font-size: .875rem; }
    nav a.active { background: #f4f4f5; color: #09090b; font-weight: 500; }
    .scrim { position: fixed; inset: 0; z-index: 40; background: rgb(0 0 0 / .4); border: 0; }
    .content { flex: 1; min-width: 0; }
    .topbar { display: flex; gap: .5rem; align-items: center; height: 3.5rem; padding: 0 1rem; border-bottom: 1px solid #e4e4e7; }
    .topbar button { width: 2.75rem; height: 2.75rem; border: 0; background: none; cursor: pointer; }
    .collapse-toggle { display: none; }
    main { padding: 1.5rem; }
    .sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
    @media (min-width: 768px) {
      .sidebar { display: flex; }
      .mobile-toggle, .scrim { display: none; }
      .collapse-toggle { display: inline-block; }
    }
  `],
})
export class AppShellComponent {
  readonly workspaces = input.required<{ id: string; name: string }[]>();
  readonly workspaceId = model.required<string>();
  readonly collapsed = signal(localStorage.getItem('app-shell:collapsed') === '1');
  readonly mobileOpen = signal(false);
  readonly nav = [
    { path: '/overview', label: 'Overview' },
    { path: '/projects', label: 'Projects' },
    { path: '/members', label: 'Members' },
    { path: '/settings', label: 'Settings' },
  ];

  constructor() {
    effect(() => localStorage.setItem('app-shell:collapsed', this.collapsed() ? '1' : '0'));
    inject(Router)
      .events.pipe(filter((e) => e instanceof NavigationEnd), takeUntilDestroyed())
      .subscribe(() => this.mobileOpen.set(false));
  }

  @HostListener('document:keydown.escape')
  closeMobile() {
    this.mobileOpen.set(false);
  }
}
