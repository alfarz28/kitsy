import { createRouter } from './router.js';

const outlet = document.querySelector('#app');
const nav = document.querySelector('#nav');
if (!outlet) throw new Error('Missing #app element');

export const router = createRouter({
  outlet,
  nav: nav ?? undefined,
  getRole: () => localStorage.getItem('role'),
});

// After sign-in or sign-out, store the role and call router.refresh() to re-run the guard.
