<script setup lang="ts">
import { computed } from 'vue';

type Tone = 'neutral' | 'info' | 'success' | 'warning' | 'destructive';

const props = withDefaults(
  defineProps<{ tone?: Tone; variant?: 'subtle' | 'solid' | 'outline'; size?: 'sm' | 'md'; dot?: boolean; live?: boolean }>(),
  { tone: 'neutral', variant: 'subtle', size: 'md', dot: false, live: false },
);

const palette: Record<Tone, { subtle: string; solid: string; outline: string; dot: string }> = {
  neutral: { subtle: 'bg-zinc-100 text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300', solid: 'bg-zinc-900 text-white', outline: 'border-zinc-300 text-zinc-700', dot: 'bg-zinc-500' },
  info: { subtle: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-300', solid: 'bg-blue-600 text-white', outline: 'border-blue-300 text-blue-700', dot: 'bg-blue-500' },
  success: { subtle: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300', solid: 'bg-emerald-600 text-white', outline: 'border-emerald-300 text-emerald-700', dot: 'bg-emerald-500' },
  warning: { subtle: 'bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300', solid: 'bg-amber-500 text-amber-950', outline: 'border-amber-300 text-amber-800', dot: 'bg-amber-500' },
  destructive: { subtle: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300', solid: 'bg-red-600 text-white', outline: 'border-red-300 text-red-700', dot: 'bg-red-500' },
};

const classes = computed(() => [
  'inline-flex items-center gap-1.5 rounded-md border font-medium',
  props.variant === 'outline' ? 'bg-transparent' : 'border-transparent',
  palette[props.tone][props.variant],
  props.size === 'sm' ? 'px-1.5 text-[11px] leading-5' : 'px-2 py-0.5 text-xs',
]);
</script>

<template>
  <span :class="classes">
    <span v-if="dot || live" class="relative flex h-1.5 w-1.5" aria-hidden="true">
      <span v-if="live" class="absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 motion-reduce:animate-none" :class="palette[tone].dot" />
      <span class="relative inline-flex h-1.5 w-1.5 rounded-full" :class="variant === 'solid' ? 'bg-current' : palette[tone].dot" />
    </span>
    <slot />
  </span>
</template>
