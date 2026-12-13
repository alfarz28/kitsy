import { Component, inject } from '@angular/core';
import { BreakpointService } from './breakpoint.service';

@Component({
  selector: 'app-shell',
  template: `
    @if (bp.isDesktop()) {
      <aside class="sidebar"><ng-content select="[nav]" /></aside>
    } @else {
      <details class="mobile-nav"><summary>Menu</summary><ng-content select="[nav]" /></details>
    }
    <main [attr.data-tier]="bp.tier()"><ng-content /></main>
  `,
})
export class AppShellComponent {
  protected readonly bp = inject(BreakpointService);
}
