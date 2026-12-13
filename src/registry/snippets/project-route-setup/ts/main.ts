import { createRouter } from './router';

const outlet = document.querySelector<HTMLElement>('#app');
const nav = document.querySelector<HTMLElement>('#nav');
if (!outlet) throw new Error('Missing #app element');

export const router = createRouter({
  outlet,
  nav: nav ?? undefined,
  getRole: () => (localStorage.getItem('role') as 'admin' | 'member' | null) ?? null,
});

// After sign-in or sign-out, store the role and call router.refresh() to re-run the guard.
