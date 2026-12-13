<script setup lang="ts">
import { computed } from 'vue';

type Kind = 'empty' | 403 | 404 | 500;

const props = defineProps<{
  kind: Kind;
  /** Empty-state copy; required when kind is 'empty'. */
  title?: string;
  description?: string;
  requestId?: string;
}>();
const emit = defineEmits<{ retry: [] }>();

const COPY = {
  403: { title: 'You do not have access', description: 'Ask a workspace admin to grant you a role with permission to view this page.' },
  404: { title: 'Page not found', description: 'The link may be broken, or the page may have been moved or deleted.' },
  500: { title: 'Something went wrong', description: 'The error has been logged. Try again, and if it keeps happening contact support.' },
} as const;

const copy = computed(() =>
  props.kind === 'empty' ? { title: props.title ?? '', description: props.description ?? '' } : COPY[props.kind],
);
</script>

<template>
  <div v-if="kind === 'empty'" class="empty">
    <h2>{{ copy.title }}</h2>
    <p class="muted">{{ copy.description }}</p>
    <div class="actions"><slot name="action" /></div>
  </div>
  <main v-else id="main" class="error">
    <p class="code">{{ kind }}</p>
    <h1>{{ copy.title }}</h1>
    <p class="muted">{{ copy.description }}</p>
    <p v-if="requestId" class="small">Request ID: <code>{{ requestId }}</code></p>
    <div class="actions">
      <button v-if="kind === 500" type="button" class="primary" @click="emit('retry')">Try again</button>
      <RouterLink to="/" class="outline">Go to dashboard</RouterLink>
    </div>
  </main>
</template>

<style scoped>
.empty { display: flex; flex-direction: column; align-items: center; padding: 3rem 1.5rem; border: 1px dashed #d4d4d8; border-radius: 0.75rem; text-align: center; }
.empty h2 { margin: 0; font-size: 1rem; }
.error { display: flex; flex-direction: column; justify-content: center; max-width: 28rem; min-height: 70dvh; margin: 0 auto; padding: 0 1.5rem; }
.code { margin: 0; color: #71717a; font-family: ui-monospace, monospace; font-size: 0.875rem; }
h1 { margin: 0.5rem 0 0; font-size: 1.875rem; letter-spacing: -0.02em; }
.muted { color: #71717a; }
.small { font-size: 0.75rem; color: #71717a; }
.actions { display: flex; flex-wrap: wrap; gap: 0.5rem; margin-top: 1.5rem; }
.primary, .outline { display: inline-flex; align-items: center; height: 2.75rem; padding: 0 1rem; border-radius: 0.375rem; font: inherit; font-weight: 500; text-decoration: none; cursor: pointer; }
.primary { border: 0; background: #18181b; color: #fff; }
.outline { border: 1px solid #e4e4e7; color: inherit; }
:focus-visible { outline: 2px solid #18181b; outline-offset: 2px; }
</style>
