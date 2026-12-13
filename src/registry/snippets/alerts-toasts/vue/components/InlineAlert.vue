<script setup lang="ts">
withDefaults(defineProps<{ tone?: 'info' | 'success' | 'warning' | 'error'; title: string }>(), { tone: 'info' });

const tones = {
  info: 'border-blue-200 bg-blue-50 text-blue-900 dark:border-blue-900 dark:bg-blue-950 dark:text-blue-100',
  success: 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-100',
  warning: 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-100',
  error: 'border-red-200 bg-red-50 text-red-900 dark:border-red-900 dark:bg-red-950 dark:text-red-100',
} as const;
</script>

<template>
  <div :role="tone === 'error' || tone === 'warning' ? 'alert' : 'status'" class="rounded-lg border p-4 text-sm" :class="tones[tone]">
    <p class="font-medium">{{ title }}</p>
    <div v-if="$slots.default" class="mt-1 opacity-90"><slot /></div>
  </div>
</template>
