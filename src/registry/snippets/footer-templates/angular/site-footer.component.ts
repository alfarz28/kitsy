import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';

export type SystemStatus = 'operational' | 'degraded' | 'outage';
export interface FooterGroup { title: string; links: { path: string; label: string }[] }

@Component({
  selector: 'app-site-footer',
  standalone: true,
  imports: [RouterLink],
  template: `
    <footer class="footer">
      @if (variant() === 'minimal') {
        <div class="minimal">
          <p>© {{ year }} Acme</p>
          <nav aria-label="Footer" class="inline-links">
            <a routerLink="/privacy">Privacy</a>
            <a routerLink="/terms">Terms</a>
            <a href="mailto:support@example.com">Contact</a>
          </nav>
          @if (status(); as s) {
            <a routerLink="/status" class="status"><span class="dot" [class]="s" aria-hidden="true"></span>{{ statusLabel() }}</a>
          }
        </div>
      } @else {
        <div class="columns">
          <div>
            <p class="brand">Acme</p>
            @if (status(); as s) {
              <a routerLink="/status" class="status"><span class="dot" [class]="s" aria-hidden="true"></span>{{ statusLabel() }}</a>
            }
          </div>
          @for (g of groups(); track g.title) {
            <nav [attr.aria-label]="g.title">
              <p class="group-title">{{ g.title }}</p>
              <ul>
                @for (l of g.links; track l.path) {
                  <li><a [routerLink]="l.path">{{ l.label }}</a></li>
                }
              </ul>
            </nav>
          }
        </div>
      }
    </footer>
  `,
  styles: [`
    .footer { border-top: 1px solid #e4e4e7; font-size: .875rem; color: #71717a; }
    a { color: inherit; text-decoration: none; }
    a:hover { color: #09090b; }
    .minimal { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; justify-content: space-between; max-width: 72rem; margin: 0 auto; padding: 1.5rem 1rem; }
    .inline-links { display: flex; gap: 1.25rem; }
    .columns { display: grid; gap: 2.5rem; max-width: 72rem; margin: 0 auto; padding: 3rem 1rem; }
    .brand, .group-title { margin: 0 0 .75rem; color: #09090b; font-weight: 600; }
    ul { display: grid; gap: .5rem; margin: 0; padding: 0; list-style: none; }
    .status { display: inline-flex; align-items: center; gap: .5rem; }
    .dot { width: .5rem; height: .5rem; border-radius: 999px; }
    .operational { background: #10b981; } .degraded { background: #f59e0b; } .outage { background: #ef4444; }
    @media (min-width: 768px) { .columns { grid-template-columns: 1.5fr repeat(auto-fit, minmax(8rem, 1fr)); } }
  `],
})
export class SiteFooterComponent {
  readonly variant = input<'minimal' | 'columns'>('minimal');
  readonly groups = input<FooterGroup[]>([]);
  readonly status = input<SystemStatus | undefined>(undefined);
  readonly year = new Date().getFullYear();
  readonly statusLabel = computed(() => {
    const s = this.status();
    return s === 'operational' ? 'All systems normal' : s === 'degraded' ? 'Degraded performance' : 'Service outage';
  });
}
