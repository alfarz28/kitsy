<script setup lang="ts">
defineProps<{ title?: string; description?: string }>();
</script>

<template>
  <div class="rounded-lg border border-zinc-200 bg-white text-zinc-950 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-50">
    <div v-if="title || $slots.action" class="flex items-start justify-between gap-4 border-b border-zinc-200 px-5 py-4 dark:border-zinc-800">
      <div>
        <h3 class="text-sm font-semibold">{{ title }}</h3>
        <p v-if="description" class="mt-0.5 text-sm text-zinc-500 dark:text-zinc-400">{{ description }}</p>
      </div>
      <slot name="action" />
    </div>
    <div class="px-5 py-4"><slot /></div>
    <div v-if="$slots.footer" class="flex items-center justify-end gap-2 border-t border-zinc-200 bg-zinc-50 px-5 py-3 dark:border-zinc-800 dark:bg-zinc-950/40">
      <slot name="footer" />
    </div>
  </div>
</template>
