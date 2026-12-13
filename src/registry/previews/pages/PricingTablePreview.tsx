import { useEffect, useState, type KeyboardEvent } from 'react';
import { Check } from 'lucide-react';
import type { PreviewProps } from '../../types';
import { cn } from '@/lib/cn';
import { PButton, bool, str } from '../kit';

type Billing = 'monthly' | 'annual';

const PLANS = [
  { id: 'starter', name: 'Starter', description: 'For individuals trying things out.', price: { monthly: 0, annual: 0 }, features: ['1 workspace', '3 roles', 'Community support'], cta: 'Create free account' },
  { id: 'team', name: 'Team', description: 'For teams that share access.', price: { monthly: 12, annual: 10 }, features: ['Unlimited workspaces', 'Custom roles and inheritance', 'Audit log (90 days)', 'Email support'], cta: 'Start 14-day trial', recommended: true },
  { id: 'enterprise', name: 'Enterprise', description: 'For security reviews and procurement.', price: { monthly: null, annual: null }, features: ['SAML SSO and SCIM', 'Audit log export', 'Custom contract'], cta: 'Talk to sales' },
] as const;

const fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const formatPrice = (v: number | null) => (v === null ? 'Custom' : v === 0 ? 'Free' : fmt.format(v));
const SAVINGS = Math.round(100 * Math.max(...PLANS.map((p) => (p.price.monthly && p.price.annual ? 1 - p.price.annual / p.price.monthly : 0))));

export function PricingTablePreview({ values }: PreviewProps) {
  const controlBilling = str(values, 'billing', 'annual') as Billing;
  const highlight = bool(values, 'highlight');
  const [billing, setBilling] = useState<Billing>(controlBilling);
  const [chosen, setChosen] = useState<string | null>(null);

  useEffect(() => setBilling(controlBilling), [controlBilling]);

  const onKey = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      const next = billing === 'monthly' ? 'annual' : 'monthly';
      setBilling(next);
      (e.currentTarget.querySelector(`[data-value="${next}"]`) as HTMLElement | null)?.focus();
    }
  };

  return (
    <section aria-labelledby="pv-pricing" className="h-full min-h-[560px] w-full overflow-auto bg-background px-5 py-8 text-foreground scrollbar-thin">
      <div className="mx-auto max-w-4xl">
        <h2 id="pv-pricing" className="text-2xl font-semibold tracking-tight @lg:text-3xl">Pricing</h2>
        <p className="mt-1 text-sm text-muted-foreground">Sample prices for layout only. Replace with your plans.</p>

        <div role="radiogroup" aria-label="Billing period" onKeyDown={onKey} className="mt-5 inline-flex rounded-lg border border-border p-1">
          {(['monthly', 'annual'] as const).map((b) => (
            <button
              key={b}
              type="button"
              role="radio"
              data-value={b}
              aria-checked={billing === b}
              tabIndex={billing === b ? 0 : -1}
              onClick={() => setBilling(b)}
              className={cn('focus-ring rounded-md px-3 py-1.5 text-sm font-medium transition-colors', billing === b ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground')}
            >
              {b === 'monthly' ? 'Monthly' : `Annual (save ${SAVINGS}%)`}
            </button>
          ))}
        </div>

        <div className="mt-6 grid gap-4 @2xl:grid-cols-3">
          {PLANS.map((plan) => {
            const featured = highlight && 'recommended' in plan && plan.recommended;
            const price = plan.price[billing];
            return (
              <article
                key={plan.id}
                aria-labelledby={`pv-plan-${plan.id}`}
                className={cn('flex flex-col rounded-xl border bg-surface p-5', featured ? 'border-foreground ring-1 ring-foreground' : 'border-border')}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 id={`pv-plan-${plan.id}`} className="font-semibold">{plan.name}</h3>
                  {featured && <span className="rounded-md bg-muted px-2 py-0.5 text-xs font-medium">Recommended</span>}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">{plan.description}</p>
                <p className="mt-5 flex items-baseline gap-1">
                  <span className="text-3xl font-semibold tracking-tight tabular-nums">{formatPrice(price)}</span>
                  {price ? <span className="text-sm text-muted-foreground">/ seat / mo</span> : null}
                </p>
                <p className="mt-1 h-4 text-xs text-muted-foreground">{price && billing === 'annual' ? `Billed annually (${fmt.format(price * 12)} / seat)` : ''}</p>
                <ul className="mt-5 flex-1 space-y-2 text-sm">
                  {plan.features.map((f) => (
                    <li key={f} className="flex gap-2">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-success" aria-hidden />
                      {f}
                    </li>
                  ))}
                </ul>
                <PButton variant={featured ? 'primary' : 'outline'} className="mt-6 w-full" onClick={() => setChosen(`${plan.name} (${billing})`)}>
                  {plan.cta}
                </PButton>
              </article>
            );
          })}
        </div>
        <p aria-live="polite" className="mt-4 min-h-4 font-mono text-xs text-muted-foreground">
          {chosen && `Selected: ${chosen}. A real app would continue to checkout or signup.`}
        </p>
      </div>
    </section>
  );
}
