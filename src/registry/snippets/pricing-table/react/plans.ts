export type Billing = 'monthly' | 'annual';

export interface Plan {
  id: string;
  name: string;
  description: string;
  /** Price per seat per month, in whole currency units. null = contact sales. */
  price: Record<Billing, number | null>;
  features: string[];
  cta: { label: string; href: string };
  recommended?: boolean;
}

// Replace with your real plans; these numbers are placeholders.
export const PLANS: Plan[] = [
  {
    id: 'starter',
    name: 'Starter',
    description: 'For individuals trying things out.',
    price: { monthly: 0, annual: 0 },
    features: ['1 workspace', '3 roles', 'Community support'],
    cta: { label: 'Create free account', href: '/signup' },
  },
  {
    id: 'team',
    name: 'Team',
    description: 'For teams that share access.',
    price: { monthly: 12, annual: 10 },
    features: ['Unlimited workspaces', 'Custom roles and inheritance', 'Audit log (90 days)', 'Email support'],
    cta: { label: 'Start 14-day trial', href: '/signup?plan=team' },
    recommended: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise',
    description: 'For security reviews and procurement.',
    price: { monthly: null, annual: null },
    features: ['SAML SSO and SCIM', 'Audit log export', 'Custom contract'],
    cta: { label: 'Talk to sales', href: 'mailto:sales@example.com' },
  },
];

export function formatPrice(value: number | null, currency = 'USD') {
  if (value === null) return 'Custom';
  if (value === 0) return 'Free';
  return new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 0 }).format(value);
}

export function annualSavingsPercent(plans: Plan[]) {
  const pct = plans
    .map((p) => (p.price.monthly && p.price.annual ? 1 - p.price.annual / p.price.monthly : 0))
    .reduce((a, b) => Math.max(a, b), 0);
  return Math.round(pct * 100);
}
