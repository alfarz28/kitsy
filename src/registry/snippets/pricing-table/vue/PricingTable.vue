<script setup lang="ts">
import { computed, ref } from 'vue';

type Billing = 'monthly' | 'annual';
interface Plan {
  id: string;
  name: string;
  description: string;
  price: Record<Billing, number | null>;
  features: string[];
  cta: { label: string; href: string };
  recommended?: boolean;
}

const props = withDefaults(defineProps<{ plans: Plan[]; highlightRecommended?: boolean }>(), { highlightRecommended: true });

const billing = ref<Billing>('annual');
const savings = computed(() =>
  Math.round(
    100 * Math.max(0, ...props.plans.map((p) => (p.price.monthly && p.price.annual ? 1 - p.price.annual / p.price.monthly : 0))),
  ),
);

const fmt = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 });
const formatPrice = (v: number | null) => (v === null ? 'Custom' : v === 0 ? 'Free' : fmt.format(v));
</script>

<template>
  <section class="pricing" aria-labelledby="pricing-heading">
    <h2 id="pricing-heading">Pricing</h2>
    <div role="radiogroup" aria-label="Billing period" class="toggle">
      <button type="button" role="radio" :aria-checked="billing === 'monthly'" @click="billing = 'monthly'">Monthly</button>
      <button type="button" role="radio" :aria-checked="billing === 'annual'" @click="billing = 'annual'">
        Annual<template v-if="savings"> (save {{ savings }}%)</template>
      </button>
    </div>
    <div class="grid">
      <article v-for="plan in plans" :key="plan.id" class="plan" :class="{ featured: highlightRecommended && plan.recommended }">
        <header>
          <h3>{{ plan.name }}</h3>
          <span v-if="highlightRecommended && plan.recommended" class="tag">Recommended</span>
        </header>
        <p class="muted">{{ plan.description }}</p>
        <p class="price">
          <span class="amount">{{ formatPrice(plan.price[billing]) }}</span>
          <span v-if="plan.price[billing]" class="muted">/ seat / month</span>
        </p>
        <ul>
          <li v-for="f in plan.features" :key="f">{{ f }}</li>
        </ul>
        <a :href="plan.cta.href" class="cta">{{ plan.cta.label }}</a>
      </article>
    </div>
  </section>
</template>

<style scoped>
.pricing { max-width: 64rem; margin: 0 auto; padding: 4rem 1rem; }
h2 { margin: 0; font-size: 1.875rem; letter-spacing: -0.02em; }
.toggle { display: inline-flex; margin-top: 1.5rem; padding: 0.25rem; border: 1px solid #e4e4e7; border-radius: 0.5rem; }
.toggle button { padding: 0.375rem 0.75rem; border: 0; border-radius: 0.375rem; background: none; font: inherit; font-size: 0.875rem; font-weight: 500; color: #52525b; cursor: pointer; }
.toggle button[aria-checked='true'] { background: #18181b; color: #fff; }
.grid { display: grid; gap: 1rem; margin-top: 2rem; }
.plan { display: flex; flex-direction: column; padding: 1.5rem; border: 1px solid #e4e4e7; border-radius: 0.75rem; }
.plan.featured { border-color: #18181b; box-shadow: 0 0 0 1px #18181b; }
header { display: flex; justify-content: space-between; align-items: center; }
h3 { margin: 0; font-size: 1rem; }
.tag { padding: 0.125rem 0.5rem; border-radius: 0.375rem; background: #f4f4f5; font-size: 0.75rem; font-weight: 500; }
.muted { color: #71717a; font-size: 0.875rem; }
.price { display: flex; align-items: baseline; gap: 0.25rem; margin: 1.5rem 0 0; }
.amount { font-size: 2.25rem; font-weight: 600; font-variant-numeric: tabular-nums; }
ul { flex: 1; margin: 1.5rem 0 0; padding-left: 1.25rem; font-size: 0.875rem; line-height: 1.8; }
.cta { display: inline-flex; align-items: center; justify-content: center; height: 2.75rem; margin-top: 1.5rem; border: 1px solid #e4e4e7; border-radius: 0.375rem; color: inherit; font-weight: 500; text-decoration: none; }
.featured .cta { background: #18181b; border-color: #18181b; color: #fff; }
:focus-visible { outline: 2px solid #18181b; outline-offset: 2px; }
@media (min-width: 768px) { .grid { grid-template-columns: repeat(3, 1fr); } }
</style>
