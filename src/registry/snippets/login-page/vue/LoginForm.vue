<script setup lang="ts">
import { reactive, ref } from 'vue';

const props = defineProps<{
  submit: (credentials: { email: string; password: string; remember: boolean }) => Promise<void>;
  oauth?: boolean;
}>();
const emit = defineEmits<{ oauth: [provider: 'github' | 'google'] }>();

const form = reactive({ email: '', password: '', remember: false });
const pending = ref(false);
const error = ref<string | null>(null);

async function onSubmit() {
  pending.value = true;
  error.value = null;
  try {
    await props.submit({ ...form, email: form.email.trim() });
  } catch (e) {
    error.value = e instanceof Error ? e.message : 'Sign in failed. Try again.';
  } finally {
    pending.value = false;
  }
}
</script>

<template>
  <div class="login">
    <h1>Sign in</h1>
    <p class="muted">No account? <RouterLink to="/signup">Create one</RouterLink></p>

    <template v-if="oauth">
      <div class="oauth">
        <button type="button" @click="emit('oauth', 'github')">GitHub</button>
        <button type="button" @click="emit('oauth', 'google')">Google</button>
      </div>
      <p class="divider"><span>or</span></p>
    </template>

    <form class="form" @submit.prevent="onSubmit">
      <div v-if="error" role="alert" class="alert">{{ error }}</div>
      <label for="email">Email</label>
      <input id="email" v-model="form.email" type="email" autocomplete="email" required />
      <div class="row">
        <label for="password">Password</label>
        <RouterLink to="/forgot-password" class="small">Forgot password?</RouterLink>
      </div>
      <input id="password" v-model="form.password" type="password" autocomplete="current-password" required />
      <label class="check"><input v-model="form.remember" type="checkbox" /> Keep me signed in</label>
      <button type="submit" class="primary" :disabled="pending">{{ pending ? 'Signing in...' : 'Sign in' }}</button>
    </form>
  </div>
</template>

<style scoped>
.login { width: 100%; max-width: 24rem; }
h1 { margin: 0; font-size: 1.5rem; letter-spacing: -0.02em; }
.muted { margin: 0.25rem 0 1.5rem; color: #71717a; font-size: 0.875rem; }
.oauth { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; }
.oauth button { height: 2.5rem; border: 1px solid #e4e4e7; border-radius: 0.375rem; background: none; cursor: pointer; font-weight: 500; }
.divider { display: flex; align-items: center; gap: 0.75rem; margin: 1.5rem 0; color: #71717a; font-size: 0.75rem; }
.divider::before, .divider::after { content: ''; flex: 1; height: 1px; background: #e4e4e7; }
.form { display: grid; gap: 0.5rem; }
.form input:not([type='checkbox']) { height: 2.5rem; padding: 0 0.75rem; border: 1px solid #e4e4e7; border-radius: 0.375rem; font: inherit; }
.row { display: flex; justify-content: space-between; align-items: center; margin-top: 0.5rem; }
.small { font-size: 0.75rem; color: #71717a; }
.check { display: flex; gap: 0.5rem; align-items: center; margin: 0.5rem 0; font-size: 0.875rem; }
.alert { padding: 0.5rem 0.75rem; border: 1px solid #fecaca; border-radius: 0.375rem; background: #fef2f2; color: #b91c1c; font-size: 0.875rem; }
.primary { height: 2.75rem; border: 0; border-radius: 0.375rem; background: #18181b; color: #fff; font-weight: 500; cursor: pointer; }
.primary:disabled { opacity: 0.6; cursor: not-allowed; }
:focus-visible { outline: 2px solid #18181b; outline-offset: 2px; }
</style>
