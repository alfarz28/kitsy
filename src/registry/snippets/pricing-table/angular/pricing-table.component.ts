import { Component, computed, input, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';

export type Billing = 'monthly' | 'annual';
export interface Plan {
  id: string;
  name: string;
  description: string;
  price: Record<Billing, number | null>;
  features: string[];
  cta: { label: string; href: string };
  recommended?: boolean;
}

@Component({
  selector: 'app-pricing-table',
  standalone: true,
  imports: [CurrencyPipe],
  template: `
    <section class="pricing" aria-labelledby="pricing-heading">
      <h2 id="pricing-heading">Pricing</h2>
      <div role="radiogroup" aria-label="Billing period" class="toggle">
        <button type="button" role="radio" [attr.aria-checked]="billing() === 'monthly'" (click)="billing.set('monthly')">Monthly</button>
        <button type="button" role="radio" [attr.aria-checked]="billing() === 'annual'" (click)="billing.set('annual')">
          Annual @if (savings()) { (save {{ savings() }}%) }
        </button>
      </div>
      <div class="grid">
        @for (plan of plans(); track plan.id) {
          @let featured = highlightRecommended() && plan.recommended;
          @let price = plan.price[billing()];
          <article class="plan" [class.featured]="featured">
            <header>
              <h3>{{ plan.name }}</h3>
              @if (featured) { <span class="tag">Recommended</span> }
            </header>
            <p class="muted">{{ plan.description }}</p>
            <p class="price">
              @if (price === null) { <span class="amount">Custom</span> }
              @else if (price === 0) { <span class="amount">Free</span> }
              @else {
                <span class="amount">{{ price | currency: 'USD' : 'symbol' : '1.0-0' }}</span>
                <span class="muted">/ seat / month</span>
              }
            </p>
            <ul>
              @for (f of plan.features; track f) { <li>{{ f }}</li> }
            </ul>
            <a [href]="plan.cta.href" class="cta">{{ plan.cta.label }}</a>
          </article>
        }
      </div>
    </section>
  `,
  styles: [`
    .pricing { max-width: 64rem; margin: 0 auto; padding: 4rem 1rem; }
    h2 { margin: 0; font-size: 1.875rem; }
    .toggle { display: inline-flex; margin-top: 1.5rem; padding: .25rem; border: 1px solid #e4e4e7; border-radius: .5rem; }
    .toggle button { padding: .375rem .75rem; border: 0; border-radius: .375rem; background: none; font: inherit; font-size: .875rem; cursor: pointer; }
    .toggle button[aria-checked='true'] { background: #18181b; color: #fff; }
    .grid { display: grid; gap: 1rem; margin-top: 2rem; }
    .plan { display: flex; flex-direction: column; padding: 1.5rem; border: 1px solid #e4e4e7; border-radius: .75rem; }
    .plan.featured { border-color: #18181b; box-shadow: 0 0 0 1px #18181b; }
    header { display: flex; justify-content: space-between; align-items: center; }
    h3 { margin: 0; font-size: 1rem; }
    .tag { padding: .125rem .5rem; border-radius: .375rem; background: #f4f4f5; font-size: .75rem; }
    .muted { color: #71717a; font-size: .875rem; }
    .price { display: flex; align-items: baseline; gap: .25rem; margin: 1.5rem 0 0; }
    .amount { font-size: 2.25rem; font-weight: 600; }
    ul { flex: 1; margin: 1.5rem 0 0; padding-left: 1.25rem; font-size: .875rem; line-height: 1.8; }
    .cta { display: inline-flex; align-items: center; justify-content: center; height: 2.75rem; margin-top: 1.5rem; border: 1px solid #e4e4e7; border-radius: .375rem; color: inherit; text-decoration: none; }
    .featured .cta { background: #18181b; color: #fff; }
    @media (min-width: 768px) { .grid { grid-template-columns: repeat(3, 1fr); } }
  `],
})
export class PricingTableComponent {
  readonly plans = input.required<Plan[]>();
  readonly highlightRecommended = input(true);
  readonly billing = signal<Billing>('annual');
  readonly savings = computed(() =>
    Math.round(100 * Math.max(0, ...this.plans().map((p) => (p.price.monthly && p.price.annual ? 1 - p.price.annual / p.price.monthly : 0)))),
  );
}
