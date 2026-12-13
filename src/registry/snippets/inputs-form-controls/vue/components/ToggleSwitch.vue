<script setup lang="ts">
defineProps<{ label: string; disabled?: boolean }>();
const checked = defineModel<boolean>({ default: false });
</script>

<template>
  <button
    type="button"
    role="switch"
    :aria-checked="checked"
    :disabled="disabled"
    class="group inline-flex items-center gap-3 text-sm disabled:cursor-not-allowed disabled:opacity-50"
    @click="checked = !checked"
  >
    <span
      class="relative h-5 w-9 rounded-full transition-colors group-focus-visible:ring-2 group-focus-visible:ring-zinc-950 group-focus-visible:ring-offset-2"
      :class="checked ? 'bg-zinc-900 dark:bg-zinc-100' : 'bg-zinc-200 dark:bg-zinc-800'"
    >
      <span
        class="absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-sm transition-transform dark:bg-zinc-950"
        :class="{ 'translate-x-4': checked }"
      />
    </span>
    {{ label }}
  </button>
</template>
