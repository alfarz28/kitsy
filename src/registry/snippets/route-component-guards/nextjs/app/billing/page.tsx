import { Gate } from '@/components/gate';

export default function BillingPage() {
  return (
    <main id="main" className="p-6">
      <h1 className="text-xl font-semibold">Billing</h1>
      <Gate
        requirement={{ permission: ['update', 'billing'] }}
        fallback={<p className="mt-4 text-sm text-zinc-500">Only owners can change the payment method.</p>}
      >
        <a href="/billing/payment-method" className="mt-4 inline-block text-sm font-medium underline">Update payment method</a>
      </Gate>
    </main>
  );
}
