<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import GoogleSignInButton from './GoogleSignInButton.vue';

const MESSAGES: Record<string, string> = {
  access_denied: 'Google sign-in was cancelled.',
  invalid_state: 'The sign-in link expired. Please try again.',
  sign_in_failed: 'We could not sign you in with Google.',
};

const route = useRoute();
const router = useRouter();
const apiUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:3000';
const errorParam = typeof route.query.error === 'string' ? route.query.error : null;
const error = ref<string | null>(errorParam ? MESSAGES[errorParam] ?? MESSAGES.sign_in_failed : null);

onMounted(async () => {
  if (error.value) return;
  try {
    const res = await fetch(`${apiUrl}/api/auth/me`, { credentials: 'include' });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await router.replace('/');
  } catch {
    error.value = MESSAGES.sign_in_failed;
  }
});
</script>

<template>
  <div v-if="error" role="alert">
    <p>{{ error }}</p>
    <GoogleSignInButton />
  </div>
  <p v-else role="status">Finishing sign-in...</p>
</template>
