<script setup lang="ts">
withDefaults(defineProps<{ preset?: 'solid' | 'subtle' | 'glass' }>(), { preset: 'solid' });
</script>

<template>
  <div class="surface-panel" :class="`surface-panel--${preset}`">
    <slot />
  </div>
</template>

<style scoped>
.surface-panel {
  border-radius: 12px;
  border: 1px solid var(--border);
  padding: 20px;
  color: var(--text);
}
.surface-panel--solid { background: var(--surface); }
.surface-panel--subtle { background: var(--surface-subtle); }
.surface-panel--glass {
  background: var(--glass-bg);
  border-color: var(--glass-border);
  -webkit-backdrop-filter: saturate(160%) blur(12px);
  backdrop-filter: saturate(160%) blur(12px);
}
</style>
