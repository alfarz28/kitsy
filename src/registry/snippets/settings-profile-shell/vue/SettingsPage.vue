<script setup lang="ts">
import { computed, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';

type Section = 'profile' | 'security' | 'danger-zone';

const props = defineProps<{
  user: { name: string; email: string; twoFactor: boolean };
  saveProfile: (data: { name: string }) => Promise<void>;
  setTwoFactor: (enabled: boolean) => Promise<void>;
  deleteAccount: () => Promise<void>;
}>();

const sections: { id: Section; label: string }[] = [
  { id: 'profile', label: 'Profile' },
  { id: 'security', label: 'Security' },
  { id: 'danger-zone', label: 'Danger zone' },
];

const route = useRoute();
const router = useRouter();
const section = computed<Section>(() => (sections.some((s) => s.id === route.query.tab) ? (route.query.tab as Section) : 'profile'));

const name = ref(props.user.name);
const saveStatus = ref<'idle' | 'saving' | 'saved' | 'error'>('idle');
const twoFactor = ref(props.user.twoFactor);
const confirmText = ref('');
const deleting = ref(false);

async function save() {
  saveStatus.value = 'saving';
  try {
    await props.saveProfile({ name: name.value.trim() });
    saveStatus.value = 'saved';
  } catch {
    saveStatus.value = 'error';
  }
}

async function toggle2fa() {
  await props.setTwoFactor(!twoFactor.value);
  twoFactor.value = !twoFactor.value;
}

const canDelete = computed(() => confirmText.value.trim().toLowerCase() === props.user.email.toLowerCase());
async function remove() {
  deleting.value = true;
  await props.deleteAccount();
}
</script>

<template>
  <div class="settings">
    <nav aria-label="Settings" class="side">
      <RouterLink
        v-for="s in sections"
        :key="s.id"
        :to="{ query: { tab: s.id } }"
        :aria-current="section === s.id ? 'page' : undefined"
        :class="{ active: section === s.id, danger: s.id === 'danger-zone' }"
      >
        {{ s.label }}
      </RouterLink>
    </nav>
    <main id="main">
      <form v-if="section === 'profile'" class="panel" @submit.prevent="save">
        <h1>Profile</h1>
        <label for="name">Display name</label>
        <input id="name" v-model="name" />
        <label for="email">Email</label>
        <input id="email" :value="user.email" readonly />
        <div class="row">
          <button type="submit" class="primary" :disabled="name === user.name || saveStatus === 'saving'">
            {{ saveStatus === 'saving' ? 'Saving...' : 'Save changes' }}
          </button>
          <span role="status">{{ saveStatus === 'saved' ? 'Saved.' : saveStatus === 'error' ? 'Could not save.' : '' }}</span>
        </div>
      </form>

      <section v-else-if="section === 'security'" class="panel">
        <h1>Security</h1>
        <div class="card">
          <div>
            <p id="tfa" class="strong">Two-factor authentication</p>
            <p class="muted">Require a code from an authenticator app at sign in.</p>
          </div>
          <button type="button" role="switch" :aria-checked="twoFactor" aria-labelledby="tfa" class="switch" @click="toggle2fa">
            <span />
          </button>
        </div>
      </section>

      <section v-else class="panel danger-panel" aria-labelledby="danger-heading">
        <h1 id="danger-heading">Delete account</h1>
        <p class="muted">This permanently deletes your account and removes you from every workspace.</p>
        <label for="confirm">Type <code>{{ user.email }}</code> to confirm</label>
        <input id="confirm" v-model="confirmText" autocomplete="off" />
        <button type="button" class="destructive" :disabled="!canDelete || deleting" @click="remove">
          {{ deleting ? 'Deleting...' : 'Delete my account' }}
        </button>
      </section>
    </main>
  </div>
</template>

<style scoped>
.settings { display: grid; gap: 2rem; max-width: 64rem; margin: 0 auto; padding: 2.5rem 1rem; }
.side { display: flex; gap: 0.25rem; overflow-x: auto; }
.side a { padding: 0.5rem 0.75rem; border-radius: 0.375rem; color: #52525b; font-size: 0.875rem; text-decoration: none; white-space: nowrap; }
.side a.active { background: #f4f4f5; color: #09090b; font-weight: 500; }
.side a.danger { color: #dc2626; }
.panel { display: grid; gap: 0.5rem; max-width: 32rem; }
h1 { margin: 0 0 0.75rem; font-size: 1.25rem; }
label { margin-top: 0.5rem; font-size: 0.875rem; font-weight: 500; }
input { height: 2.5rem; padding: 0 0.75rem; border: 1px solid #e4e4e7; border-radius: 0.375rem; font: inherit; }
input[readonly] { background: #fafafa; color: #71717a; }
.row { display: flex; align-items: center; gap: 0.75rem; margin-top: 0.75rem; color: #71717a; font-size: 0.875rem; }
.primary, .destructive { height: 2.25rem; padding: 0 1rem; border: 0; border-radius: 0.375rem; color: #fff; font-weight: 500; cursor: pointer; }
.primary { background: #18181b; }
.destructive { justify-self: start; margin-top: 0.75rem; background: #dc2626; }
button:disabled { opacity: 0.5; cursor: not-allowed; }
.card { display: flex; justify-content: space-between; gap: 1rem; padding: 1rem; border: 1px solid #e4e4e7; border-radius: 0.5rem; }
.strong { margin: 0; font-weight: 500; font-size: 0.875rem; }
.muted { margin: 0; color: #71717a; font-size: 0.875rem; }
.switch { position: relative; flex-shrink: 0; width: 2.75rem; height: 1.5rem; border: 0; border-radius: 999px; background: #e4e4e7; cursor: pointer; }
.switch[aria-checked='true'] { background: #18181b; }
.switch span { position: absolute; top: 2px; left: 2px; width: 1.25rem; height: 1.25rem; border-radius: 999px; background: #fff; transition: left 0.15s; }
.switch[aria-checked='true'] span { left: calc(100% - 1.25rem - 2px); }
.danger-panel { padding: 1.25rem; border: 1px solid #fecaca; border-radius: 0.5rem; }
:focus-visible { outline: 2px solid #18181b; outline-offset: 2px; }
@media (min-width: 768px) {
  .settings { grid-template-columns: 12rem 1fr; }
  .side { flex-direction: column; }
}
</style>
