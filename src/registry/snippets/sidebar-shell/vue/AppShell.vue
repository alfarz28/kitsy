<script setup lang="ts">
import { ref, watch } from 'vue';
import { useRoute } from 'vue-router';

const props = defineProps<{ workspaces: { id: string; name: string }[] }>();
const workspaceId = defineModel<string>('workspaceId', { required: true });

const nav = [
  { to: '/', label: 'Overview', icon: '⌂' },
  { to: '/projects', label: 'Projects', icon: '▤' },
  { to: '/members', label: 'Members', icon: '☺' },
  { to: '/settings', label: 'Settings', icon: '⚙' },
];

const collapsed = ref(localStorage.getItem('app-shell:collapsed') === '1');
const mobileOpen = ref(false);
const route = useRoute();

watch(collapsed, (v) => localStorage.setItem('app-shell:collapsed', v ? '1' : '0'));
watch(() => route.fullPath, () => (mobileOpen.value = false));
</script>

<template>
  <div class="shell" @keydown.esc="mobileOpen = false">
    <aside class="sidebar" :class="{ collapsed, open: mobileOpen }" aria-label="Sidebar">
      <label class="workspace" :class="{ 'sr-only': collapsed }">
        <span class="sr-only">Workspace</span>
        <select v-model="workspaceId">
          <option v-for="w in props.workspaces" :key="w.id" :value="w.id">{{ w.name }}</option>
        </select>
      </label>
      <nav aria-label="Main">
        <RouterLink v-for="item in nav" :key="item.to" :to="item.to" :title="collapsed ? item.label : undefined" exact-active-class="active">
          <span aria-hidden="true" class="icon">{{ item.icon }}</span>
          <span :class="{ 'sr-only': collapsed }">{{ item.label }}</span>
        </RouterLink>
      </nav>
    </aside>
    <button v-if="mobileOpen" class="scrim" type="button" aria-label="Close navigation" @click="mobileOpen = false" />
    <div class="content">
      <header class="topbar">
        <button type="button" class="mobile-toggle" aria-label="Open navigation" @click="mobileOpen = true">☰</button>
        <button type="button" class="collapse-toggle" :aria-pressed="collapsed" :aria-label="collapsed ? 'Expand sidebar' : 'Collapse sidebar'" @click="collapsed = !collapsed">
          {{ collapsed ? '»' : '«' }}
        </button>
      </header>
      <main id="main"><slot /></main>
    </div>
  </div>
</template>

<style scoped>
.shell { display: flex; min-height: 100dvh; }
.sidebar { width: 15rem; flex-shrink: 0; border-right: 1px solid #e4e4e7; padding: 0.75rem; display: none; flex-direction: column; gap: 1rem; transition: width 0.2s; }
.sidebar.collapsed { width: 4rem; }
.sidebar.open { display: flex; position: fixed; inset: 0 auto 0 0; z-index: 50; width: 18rem; background: #fff; }
.workspace select { width: 100%; height: 2.25rem; border: 1px solid #e4e4e7; border-radius: 0.375rem; padding: 0 0.5rem; }
nav { display: grid; gap: 0.125rem; }
nav a { display: flex; align-items: center; gap: 0.625rem; height: 2.25rem; padding: 0 0.625rem; border-radius: 0.375rem; color: #52525b; text-decoration: none; font-size: 0.875rem; }
nav a:hover { background: #fafafa; }
nav a.active { background: #f4f4f5; color: #09090b; font-weight: 500; }
.icon { width: 1rem; text-align: center; }
.scrim { position: fixed; inset: 0; z-index: 40; background: rgb(0 0 0 / 0.4); border: 0; }
.content { flex: 1; min-width: 0; display: flex; flex-direction: column; }
.topbar { display: flex; align-items: center; gap: 0.5rem; height: 3.5rem; padding: 0 1rem; border-bottom: 1px solid #e4e4e7; }
.topbar button { width: 2.75rem; height: 2.75rem; border: 0; background: none; border-radius: 0.375rem; cursor: pointer; }
.collapse-toggle { display: none; }
main { padding: 1.5rem; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); white-space: nowrap; }
:focus-visible { outline: 2px solid #18181b; outline-offset: 2px; }
@media (min-width: 768px) {
  .sidebar { display: flex; }
  .sidebar.open { position: static; width: 15rem; }
  .mobile-toggle, .scrim { display: none; }
  .collapse-toggle { display: inline-block; }
}
</style>
