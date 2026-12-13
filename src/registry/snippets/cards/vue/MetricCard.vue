<script setup lang="ts">
import { computed } from 'vue';

const props = withDefaults(defineProps<{ label: string; value: string; delta: number; period?: string }>(), {
  period: 'vs last month',
});
const up = computed(() => props.delta >= 0);
</script>

<template>
  <div class="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
    <p class="text-sm text-zinc-500">{{ label }}</p>
    <p class="mt-2 text-2xl font-semibold tabular-nums tracking-tight">{{ value }}</p>
    <p class="mt-2 flex items-center gap-2 text-xs text-zinc-500">
      <span
        class="inline-flex items-center rounded px-1.5 py-0.5 font-medium tabular-nums"
        :class="up ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400' : 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400'"
      >
        <span aria-hidden="true">{{ up ? '▲' : '▼' }}</span>
        <span class="sr-only">{{ up ? 'Up' : 'Down' }}</span>
        &nbsp;{{ Math.abs(delta).toFixed(1) }}%
      </span>
      {{ period }}
    </p>
  </div>
</template>
