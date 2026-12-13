import { ref } from 'vue';
import { isRole, type Role } from './rbac';

const role = ref<Role | null>(null);
const ready = fetch('/api/session', { credentials: 'include' })
  .then((r) => (r.ok ? r.json() : null))
  .then((data: { role?: unknown } | null) => {
    role.value = isRole(data?.role) ? data.role : null;
  })
  .catch(() => {
    role.value = null;
  });

/** Module-level singleton: resolved once, shared by the router and components. */
export function useSession() {
  return { role, ready };
}
