<script setup lang="ts">
withDefaults(defineProps<{ brand?: string }>(), { brand: 'Acme' });
</script>

<template>
  <div class="auth">
    <div class="form-col">
      <RouterLink to="/" class="brand">{{ brand }}</RouterLink>
      <main id="main" class="form-area">
        <slot />
      </main>
      <p class="legal">
        <RouterLink to="/terms">Terms</RouterLink> · <RouterLink to="/privacy">Privacy</RouterLink>
      </p>
    </div>
    <aside v-if="$slots.aside" class="panel">
      <slot name="aside" />
    </aside>
  </div>
</template>

<style scoped>
.auth { display: grid; min-height: 100dvh; }
.form-col { display: flex; flex-direction: column; padding: 2rem 1.5rem; }
.brand { font-size: 0.875rem; font-weight: 600; color: inherit; text-decoration: none; }
.form-area { display: flex; flex: 1; flex-direction: column; justify-content: center; width: 100%; max-width: 24rem; margin: 0 auto; padding: 2.5rem 0; }
.legal { font-size: 0.75rem; color: #71717a; }
.legal a { color: inherit; }
.panel { display: none; flex-direction: column; justify-content: flex-end; padding: 2.5rem; border-left: 1px solid #e4e4e7; background: #fafafa; }
@media (min-width: 1024px) {
  .auth { grid-template-columns: 1fr 1fr; }
  .panel { display: flex; }
}
</style>
