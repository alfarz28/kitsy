<script setup lang="ts">
import { ref, useId } from 'vue';

defineProps<{ label: string; error?: string; autocomplete?: 'current-password' | 'new-password' }>();
const model = defineModel<string>({ default: '' });
const visible = ref(false);
const id = useId();
</script>

<template>
  <div class="grid gap-1.5">
    <label :for="id" class="text-sm font-medium">{{ label }}</label>
    <div class="relative">
      <input
        :id="id"
        v-model="model"
        :type="visible ? 'text' : 'password'"
        :autocomplete="autocomplete ?? 'current-password'"
        :aria-invalid="error ? true : undefined"
        :aria-describedby="error ? `${id}-error` : undefined"
        class="h-9 w-full rounded-md border border-zinc-200 bg-white px-3 pr-16 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 aria-[invalid=true]:border-red-500 dark:border-zinc-800 dark:bg-zinc-950"
      />
      <button
        type="button"
        class="absolute inset-y-0 right-0 px-3 text-xs font-medium text-zinc-500 hover:text-zinc-900"
        :aria-pressed="visible"
        @click="visible = !visible"
      >
        {{ visible ? 'Hide' : 'Show' }}
      </button>
    </div>
    <p v-if="error" :id="`${id}-error`" class="text-xs text-red-600">{{ error }}</p>
  </div>
</template>
