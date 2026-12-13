import { useState } from 'react';
import { Check } from 'lucide-react';
import { PLANS, annualSavingsPercent, formatPrice, type Billing } from './plans';

export function PricingTable({ highlightRecommended = true }: { highlightRecommended?: boolean }) {
  const [billing, setBilling] = useState<Billing>('annual');
  const savings = annualSavingsPercent(PLANS);

  return (
    <section aria-labelledby="pricing-heading" className="mx-auto max-w-5xl px-4 py-16">
      <h2 id="pricing-heading" className="text-3xl font-semibold tracking-tight">Pricing</h2>

      <div role="radiogroup" aria-label="Billing period" className="mt-6 inline-flex rounded-lg border border-zinc-200 p-1 dark:border-zinc-800">
        {(['monthly', 'annual'] as const).map((b) => (
          <button
            key={b}
            type="button"
            role="radio"
            aria-checked={billing === b}
            onClick={() => setBilling(b)}
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${billing === b ? 'bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900' : 'text-zinc-600 dark:text-zinc-400'}`}
          >
            {b === 'monthly' ? 'Monthly' : `Annual${savings ? ` (save ${savings}%)` : ''}`}
          </button>
        ))}
      </div>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {PLANS.map((plan) => {
          const featured = highlightRecommended && plan.recommended;
          const price = plan.price[billing];
          return (
            <article
              key={plan.id}
              aria-labelledby={`${plan.id}-name`}
              className={`flex flex-col rounded-xl border p-6 ${featured ? 'border-zinc-900 ring-1 ring-zinc-900 dark:border-zinc-50 dark:ring-zinc-50' : 'border-zinc-200 dark:border-zinc-800'}`}
            >
              <div className="flex items-center justify-between">
                <h3 id={`${plan.id}-name`} className="font-semibold">{plan.name}</h3>
                {featured && <span className="rounded-md bg-zinc-100 px-2 py-0.5 text-xs font-medium dark:bg-zinc-800">Recommended</span>}
              </div>
              <p className="mt-1 text-sm text-zinc-500">{plan.description}</p>
              <p className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-semibold tracking-tight tabular-nums">{formatPrice(price)}</span>
                {price ? <span className="text-sm text-zinc-500">/ seat / month</span> : null}
              </p>
              <p className="mt-1 h-4 text-xs text-zinc-500">{price && billing === 'annual' ? 'Billed annually' : ''}</p>
              <ul className="mt-6 flex-1 space-y-2 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden />{f}</li>
                ))}
              </ul>
              <a
                href={plan.cta.href}
                className={`mt-6 inline-flex h-10 items-center justify-center rounded-md text-sm font-medium ${featured ? 'bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900' : 'border border-zinc-200 dark:border-zinc-800'}`}
              >
                {plan.cta.label}
              </a>
            </article>
          );
        })}
      </div>
    </section>
  );
}
