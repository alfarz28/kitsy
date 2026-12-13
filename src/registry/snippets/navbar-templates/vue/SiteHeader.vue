<script setup lang="ts">
import { onBeforeUnmount, ref, watch } from 'vue';
import { useRoute } from 'vue-router';

const links = [
  { to: '/product', label: 'Product' },
  { to: '/pricing', label: 'Pricing' },
  { to: '/docs', label: 'Docs' },
  { to: '/changelog', label: 'Changelog' },
];

withDefaults(defineProps<{ sticky?: boolean }>(), { sticky: true });

const open = ref(false);
const route = useRoute();

watch(() => route.fullPath, () => (open.value = false));

function onKey(e: KeyboardEvent) {
  if (e.key === 'Escape') open.value = false;
}
watch(open, (isOpen) => {
  if (isOpen) document.addEventListener('keydown', onKey);
  else document.removeEventListener('keydown', onKey);
});
onBeforeUnmount(() => document.removeEventListener('keydown', onKey));
</script>

<template>
  <header class="site-header" :class="{ 'is-sticky': sticky }">
    <div class="bar">
      <RouterLink to="/" class="brand">Acme</RouterLink>
      <nav aria-label="Primary" class="links">
        <RouterLink v-for="l in links" :key="l.to" :to="l.to" active-class="is-active">{{ l.label }}</RouterLink>
      </nav>
      <div class="actions">
        <RouterLink to="/login" class="ghost">Sign in</RouterLink>
        <RouterLink to="/signup" class="primary">Start free trial</RouterLink>
      </div>
      <button
        type="button"
        class="menu-toggle"
        :aria-expanded="open"
        aria-controls="mobile-menu"
        :aria-label="open ? 'Close menu' : 'Open menu'"
        @click="open = !open"
      >
        <span aria-hidden="true">{{ open ? '✕' : '☰' }}</span>
      </button>
    </div>
    <nav v-if="open" id="mobile-menu" aria-label="Mobile" class="mobile">
      <RouterLink v-for="l in links" :key="l.to" :to="l.to">{{ l.label }}</RouterLink>
      <RouterLink to="/signup" class="primary">Start free trial</RouterLink>
    </nav>
  </header>
</template>

<style scoped>
.site-header { border-bottom: 1px solid #e4e4e7; background: rgb(255 255 255 / 0.85); backdrop-filter: blur(12px); }
.site-header.is-sticky { position: sticky; top: 0; z-index: 40; }
.bar { display: flex; align-items: center; gap: 1.5rem; height: 3.5rem; max-width: 72rem; margin: 0 auto; padding: 0 1rem; }
.brand { font-weight: 600; font-size: 0.875rem; color: inherit; text-decoration: none; }
.links, .actions { display: none; gap: 1.25rem; font-size: 0.875rem; }
.links a { color: #52525b; text-decoration: none; }
.links a:hover, .links a.is-active { color: #09090b; }
.actions { margin-left: auto; gap: 0.5rem; }
.ghost, .primary { padding: 0.375rem 0.75rem; border-radius: 0.375rem; font-weight: 500; text-decoration: none; }
.ghost { color: #52525b; }
.primary { background: #18181b; color: #fff; }
.menu-toggle { margin-left: auto; width: 2.75rem; height: 2.75rem; border: 0; background: none; cursor: pointer; border-radius: 0.375rem; }
.mobile { display: grid; gap: 0.25rem; padding: 0.75rem 1rem; border-top: 1px solid #e4e4e7; }
.mobile a { padding: 0.625rem 0.5rem; color: inherit; text-decoration: none; }
.mobile .primary { text-align: center; color: #fff; }
:focus-visible { outline: 2px solid #18181b; outline-offset: 2px; }
@media (min-width: 768px) {
  .links, .actions { display: flex; }
  .menu-toggle, .mobile { display: none; }
}
</style>
