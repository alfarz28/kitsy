import type { Metadata } from 'next';
import Link from 'next/link';
import { PLANS, annualSavingsPercent, formatPrice, type Billing } from '@/lib/plans';

export const metadata: Metadata = { title: 'Pricing' };

/**
 * Server-rendered: the billing period lives in ?billing= so the toggle is a pair
 * of links, works without JavaScript and every price view has a shareable URL.
 */
export default async function PricingPage({ searchParams }: { searchParams: Promise<{ billing?: string }> }) {
  const { billing: raw } = await searchParams;
  const billing: Billing = raw === 'monthly' ? 'monthly' : 'annual';
  const savings = annualSavingsPercent(PLANS);

  return (
    <main id="main" className="mx-auto max-w-5xl px-4 py-16">
      <h1 className="text-3xl font-semibold tracking-tight">Pricing</h1>
      <nav aria-label="Billing period" className="mt-6 inline-flex rounded-lg border border-zinc-200 p-1 dark:border-zinc-800">
        {(['monthly', 'annual'] as const).map((b) => (
          <Link
            key={b}
            href={`?billing=${b}`}
            scroll={false}
            aria-current={billing === b ? 'true' : undefined}
            className={`rounded-md px-3 py-1.5 text-sm font-medium ${billing === b ? 'bg-zinc-900 text-white dark:bg-zinc-50 dark:text-zinc-900' : 'text-zinc-600'}`}
          >
            {b === 'monthly' ? 'Monthly' : `Annual (save ${savings}%)`}
          </Link>
        ))}
      </nav>
      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {PLANS.map((plan) => {
          const price = plan.price[billing];
          return (
            <article key={plan.id} className={`flex flex-col rounded-xl border p-6 ${plan.recommended ? 'border-zinc-900 ring-1 ring-zinc-900' : 'border-zinc-200 dark:border-zinc-800'}`}>
              <h2 className="font-semibold">{plan.name}</h2>
              <p className="mt-1 text-sm text-zinc-500">{plan.description}</p>
              <p className="mt-6 text-4xl font-semibold tabular-nums">{formatPrice(price)}</p>
              {price ? <p className="text-sm text-zinc-500">per seat / month{billing === 'annual' ? ', billed annually' : ''}</p> : null}
              <ul className="mt-6 flex-1 list-disc space-y-2 pl-5 text-sm">
                {plan.features.map((f) => <li key={f}>{f}</li>)}
              </ul>
              <Link href={plan.cta.href} className="mt-6 inline-flex h-10 items-center justify-center rounded-md border border-zinc-200 text-sm font-medium">
                {plan.cta.label}
              </Link>
            </article>
          );
        })}
      </div>
    </main>
  );
}
