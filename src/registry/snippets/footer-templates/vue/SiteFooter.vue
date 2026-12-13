<script setup lang="ts">
type SystemStatus = 'operational' | 'degraded' | 'outage';

const props = withDefaults(
  defineProps<{
    variant?: 'minimal' | 'columns';
    groups?: { title: string; links: { to: string; label: string }[] }[];
    status?: SystemStatus;
  }>(),
  { variant: 'minimal', groups: () => [] },
);

const label: Record<SystemStatus, string> = { operational: 'All systems normal', degraded: 'Degraded performance', outage: 'Service outage' };
const year = new Date().getFullYear();
</script>

<template>
  <footer class="footer">
    <div v-if="props.variant === 'minimal'" class="minimal">
      <p>© {{ year }} Acme</p>
      <nav aria-label="Footer" class="inline-links">
        <RouterLink to="/privacy">Privacy</RouterLink>
        <RouterLink to="/terms">Terms</RouterLink>
        <a href="mailto:support@example.com">Contact</a>
      </nav>
      <RouterLink v-if="props.status" to="/status" class="status">
        <span class="dot" :class="props.status" aria-hidden="true" />{{ label[props.status] }}
      </RouterLink>
    </div>
    <div v-else class="columns">
      <div class="intro">
        <p class="brand">Acme</p>
        <RouterLink v-if="props.status" to="/status" class="status">
          <span class="dot" :class="props.status" aria-hidden="true" />{{ label[props.status] }}
        </RouterLink>
      </div>
      <nav v-for="g in props.groups" :key="g.title" :aria-label="g.title">
        <p class="group-title">{{ g.title }}</p>
        <ul>
          <li v-for="l in g.links" :key="l.to"><RouterLink :to="l.to">{{ l.label }}</RouterLink></li>
        </ul>
      </nav>
    </div>
  </footer>
</template>

<style scoped>
.footer { border-top: 1px solid #e4e4e7; font-size: 0.875rem; color: #71717a; }
.footer a { color: inherit; text-decoration: none; }
.footer a:hover { color: #09090b; }
.minimal { display: flex; flex-wrap: wrap; gap: 1rem; align-items: center; justify-content: space-between; max-width: 72rem; margin: 0 auto; padding: 1.5rem 1rem; }
.inline-links { display: flex; flex-wrap: wrap; gap: 1.25rem; }
.columns { display: grid; gap: 2.5rem; max-width: 72rem; margin: 0 auto; padding: 3rem 1rem; }
.brand, .group-title { margin: 0 0 0.75rem; color: #09090b; font-weight: 600; }
ul { display: grid; gap: 0.5rem; margin: 0; padding: 0; list-style: none; }
.status { display: inline-flex; align-items: center; gap: 0.5rem; }
.dot { width: 0.5rem; height: 0.5rem; border-radius: 999px; }
.dot.operational { background: #10b981; }
.dot.degraded { background: #f59e0b; }
.dot.outage { background: #ef4444; }
@media (min-width: 768px) { .columns { grid-template-columns: 1.5fr repeat(auto-fit, minmax(8rem, 1fr)); } }
</style>
