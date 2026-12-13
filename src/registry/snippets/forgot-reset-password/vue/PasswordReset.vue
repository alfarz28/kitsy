<script setup lang="ts">
import { onBeforeUnmount, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();
const token = typeof route.query.token === 'string' ? route.query.token : null;

const email = ref('');
const sentTo = ref<string | null>(null);
const cooldown = ref(0);
const password = ref('');
const confirm = ref('');
const error = ref<string | null>(null);
const pending = ref(false);
let timer: number | undefined;

function startCooldown() {
  cooldown.value = 30;
  window.clearInterval(timer);
  timer = window.setInterval(() => {
    cooldown.value -= 1;
    if (cooldown.value <= 0) window.clearInterval(timer);
  }, 1000);
}
onBeforeUnmount(() => window.clearInterval(timer));

async function requestLink() {
  pending.value = true;
  try {
    await fetch('/api/auth/forgot-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: email.value.trim() }),
    });
    sentTo.value = email.value.trim();
    startCooldown();
  } finally {
    pending.value = false;
  }
}

async function reset() {
  if (password.value.length < 8) return (error.value = 'Use at least 8 characters.');
  if (password.value !== confirm.value) return (error.value = 'Passwords do not match.');
  pending.value = true;
  error.value = null;
  const res = await fetch('/api/auth/reset-password', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, password: password.value }),
  });
  pending.value = false;
  if (res.ok) router.push({ path: '/login', query: { reset: '1' } });
  else error.value = 'This link has expired. Request a new one.';
}
</script>

<template>
  <main id="main" class="reset">
    <form v-if="token" class="form" @submit.prevent="reset">
      <h1>Choose a new password</h1>
      <p v-if="error" role="alert" class="alert">{{ error }}</p>
      <label for="password">New password</label>
      <input id="password" v-model="password" type="password" autocomplete="new-password" />
      <label for="confirm">Confirm password</label>
      <input id="confirm" v-model="confirm" type="password" autocomplete="new-password" />
      <button type="submit" class="primary" :disabled="pending">{{ pending ? 'Saving...' : 'Update password' }}</button>
    </form>

    <div v-else-if="sentTo" role="status">
      <h1>Check your email</h1>
      <p class="muted">If an account exists for <strong>{{ sentTo }}</strong>, a reset link is on its way.</p>
      <button type="button" class="outline" :disabled="cooldown > 0 || pending" @click="requestLink">
        {{ cooldown > 0 ? `Resend in ${cooldown}s` : 'Resend link' }}
      </button>
    </div>

    <form v-else class="form" @submit.prevent="requestLink">
      <h1>Reset your password</h1>
      <p class="muted">Enter the email you sign in with.</p>
      <label for="email">Email</label>
      <input id="email" v-model="email" type="email" autocomplete="email" required />
      <button type="submit" class="primary" :disabled="pending">{{ pending ? 'Sending...' : 'Send reset link' }}</button>
      <RouterLink to="/login" class="back">Back to sign in</RouterLink>
    </form>
  </main>
</template>

<style scoped>
.reset { max-width: 24rem; margin: 12vh auto; padding: 0 1.5rem; }
h1 { margin: 0 0 0.25rem; font-size: 1.5rem; }
.muted { color: #71717a; font-size: 0.875rem; }
.form { display: grid; gap: 0.5rem; }
label { margin-top: 0.5rem; font-size: 0.875rem; font-weight: 500; }
input { height: 2.5rem; padding: 0 0.75rem; border: 1px solid #e4e4e7; border-radius: 0.375rem; font: inherit; }
.alert { padding: 0.5rem 0.75rem; border-radius: 0.375rem; background: #fef2f2; color: #b91c1c; font-size: 0.875rem; }
.primary, .outline { height: 2.75rem; margin-top: 0.75rem; padding: 0 1rem; border-radius: 0.375rem; font-weight: 500; cursor: pointer; }
.primary { border: 0; background: #18181b; color: #fff; }
.outline { border: 1px solid #e4e4e7; background: none; }
button:disabled { opacity: 0.5; cursor: not-allowed; }
.back { margin-top: 0.5rem; text-align: center; font-size: 0.875rem; color: #71717a; }
:focus-visible { outline: 2px solid #18181b; outline-offset: 2px; }
</style>
