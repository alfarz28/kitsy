<script setup lang="ts">
import { useToast } from '../composables/useToast';

const { toasts, dismiss, hold, release } = useToast();

const accent = {
  info: 'bg-blue-500',
  success: 'bg-emerald-500',
  warning: 'bg-amber-500',
  error: 'bg-red-500',
} as const;
</script>

<template>
  <!-- Mount once in App.vue -->
  <TransitionGroup tag="ol" name="toast" aria-label="Notifications" class="fixed bottom-4 right-4 z-50 flex w-[min(380px,calc(100vw-2rem))] flex-col gap-2">
    <li
      v-for="t in toasts"
      :key="t.id"
      :role="t.tone === 'error' ? 'alert' : 'status'"
      class="flex gap-3 rounded-lg border border-zinc-200 bg-white p-4 text-sm shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
      @mouseenter="hold(t.id)"
      @mouseleave="release(t.id)"
      @focusin="hold(t.id)"
      @focusout="release(t.id)"
    >
      <span class="mt-1.5 h-2 w-2 shrink-0 rounded-full" :class="accent[t.tone]" aria-hidden="true" />
      <div class="flex-1">
        <p class="font-medium">{{ t.title }}</p>
        <p v-if="t.description" class="mt-0.5 text-zinc-500">{{ t.description }}</p>
      </div>
      <button type="button" class="h-6 w-6 rounded text-zinc-400 hover:text-zinc-900" aria-label="Dismiss notification" @click="dismiss(t.id)">✕</button>
    </li>
  </TransitionGroup>
</template>

<style scoped>
.toast-enter-active, .toast-leave-active { transition: opacity 180ms ease, transform 180ms ease; }
.toast-enter-from, .toast-leave-to { opacity: 0; transform: translateY(8px); }
@media (prefers-reduced-motion: reduce) {
  .toast-enter-active, .toast-leave-active { transition: none; }
}
</style>
