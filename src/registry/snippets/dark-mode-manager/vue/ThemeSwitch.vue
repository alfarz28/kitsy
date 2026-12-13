<script setup lang="ts">
import { useTheme } from './useTheme';

const { state, setPreference } = useTheme();
const options = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'System' },
] as const;
</script>

<template>
  <div role="radiogroup" aria-label="Theme" class="switch">
    <button
      v-for="o in options"
      :key="o.value"
      type="button"
      role="radio"
      :aria-checked="state.preference === o.value"
      @click="setPreference(o.value)"
    >
      {{ o.label }}
    </button>
  </div>
</template>

<style scoped>
.switch { display: inline-flex; gap: 0.25rem; padding: 0.25rem; border: 1px solid var(--border); border-radius: 0.5rem; }
button { padding: 0.375rem 0.75rem; border: 0; border-radius: 0.375rem; background: none; color: var(--muted); cursor: pointer; }
button[aria-checked='true'] { background: var(--bg); color: var(--fg); }
button:focus-visible { outline: 2px solid var(--fg); outline-offset: 2px; }
</style>
