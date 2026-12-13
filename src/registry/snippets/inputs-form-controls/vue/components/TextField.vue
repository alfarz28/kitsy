<script setup lang="ts">
import { computed, useId } from 'vue';

const props = defineProps<{
  label: string;
  type?: 'text' | 'email' | 'url' | 'search' | 'tel';
  hint?: string;
  error?: string;
  disabled?: boolean;
}>();
const model = defineModel<string>({ default: '' });

const id = useId();
const describedBy = computed(() => (props.error ? `${id}-error` : props.hint ? `${id}-hint` : undefined));
</script>

<template>
  <div class="grid gap-1.5">
    <label :for="id" class="text-sm font-medium text-zinc-900 dark:text-zinc-100">{{ label }}</label>
    <input
      :id="id"
      v-model="model"
      :type="type ?? 'text'"
      :disabled="disabled"
      :aria-invalid="error ? true : undefined"
      :aria-describedby="describedBy"
      class="h-9 w-full rounded-md border border-zinc-200 bg-white px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 disabled:cursor-not-allowed disabled:opacity-50 aria-[invalid=true]:border-red-500 dark:border-zinc-800 dark:bg-zinc-950"
    />
    <p v-if="error" :id="`${id}-error`" class="text-xs text-red-600">{{ error }}</p>
    <p v-else-if="hint" :id="`${id}-hint`" class="text-xs text-zinc-500">{{ hint }}</p>
  </div>
</template>
