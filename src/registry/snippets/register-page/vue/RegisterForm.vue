<script setup lang="ts">
import { computed, reactive, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    submit: (values: { name: string; email: string; password: string; company?: string }) => Promise<void>;
    showCompany?: boolean;
  }>(),
  { showCompany: false },
);

const form = reactive({ name: '', email: '', company: '', password: '' });
const pending = ref(false);
const error = ref<string | null>(null);

const strength = computed(() => {
  const p = form.password;
  const missing = [
    p.length >= 12 ? null : 'Use 12 or more characters',
    /[a-z]/.test(p) && /[A-Z]/.test(p) ? null : 'Mix upper and lower case',
    /\d/.test(p) ? null : 'Add a number',
    /[^A-Za-z0-9]/.test(p) ? null : 'Add a symbol',
  ].filter((m): m is string => m !== null);
  const score = p.length < 8 ? 0 : Math.max(1, 4 - missing.length);
  return { score, label: ['Too short', 'Weak', 'Fair', 'Good', 'Strong'][score], hint: missing[0] };
});

async function onSubmit() {
  if (strength.value.score < 2) {
    error.value = 'Choose a stronger password.';
    return;
  }
  pending.value = true;
  error.value = null;
  try {
    await props.submit({
      name: form.name.trim(),
      email: form.email.trim(),
      password: form.password,
      company: props.showCompany ? form.company.trim() || undefined : undefined,
    });
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Could not create the account.';
  } finally {
    pending.value = false;
  }
}
</script>

<template>
  <form class="form" @submit.prevent="onSubmit">
    <p v-if="error" role="alert" class="alert">{{ error }}</p>
    <label for="name">Full name</label>
    <input id="name" v-model="form.name" autocomplete="name" required />
    <label for="email">Work email</label>
    <input id="email" v-model="form.email" type="email" autocomplete="email" required />
    <template v-if="showCompany">
      <label for="company">Company <span class="muted">(optional)</span></label>
      <input id="company" v-model="form.company" autocomplete="organization" />
    </template>
    <label for="password">Password</label>
    <input id="password" v-model="form.password" type="password" autocomplete="new-password" required aria-describedby="password-help" />
    <div class="bars" aria-hidden="true">
      <span v-for="i in 4" :key="i" :class="{ on: strength.score >= i }" :data-score="strength.score" />
    </div>
    <p id="password-help" class="muted small" aria-live="polite">
      {{ form.password ? `${strength.label}${strength.hint ? `. ${strength.hint}.` : '.'}` : 'At least 8 characters.' }}
    </p>
    <button type="submit" class="primary" :disabled="pending">{{ pending ? 'Creating account...' : 'Create account' }}</button>
  </form>
</template>

<style scoped>
.form { display: grid; gap: 0.5rem; width: 100%; max-width: 24rem; }
label { margin-top: 0.5rem; font-size: 0.875rem; font-weight: 500; }
input { height: 2.5rem; padding: 0 0.75rem; border: 1px solid #e4e4e7; border-radius: 0.375rem; font: inherit; }
.muted { color: #71717a; font-weight: 400; }
.small { margin: 0; font-size: 0.75rem; }
.bars { display: flex; gap: 0.25rem; }
.bars span { flex: 1; height: 0.25rem; border-radius: 999px; background: #e4e4e7; }
.bars span.on[data-score='1'] { background: #ef4444; }
.bars span.on[data-score='2'] { background: #f59e0b; }
.bars span.on[data-score='3'] { background: #84cc16; }
.bars span.on[data-score='4'] { background: #10b981; }
.alert { padding: 0.5rem 0.75rem; border-radius: 0.375rem; background: #fef2f2; color: #b91c1c; font-size: 0.875rem; }
.primary { height: 2.75rem; margin-top: 0.75rem; border: 0; border-radius: 0.375rem; background: #18181b; color: #fff; font-weight: 500; cursor: pointer; }
.primary:disabled { opacity: 0.6; cursor: not-allowed; }
:focus-visible { outline: 2px solid #18181b; outline-offset: 2px; }
</style>
