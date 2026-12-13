import { createRouter, createWebHistory } from 'vue-router';
import { checkAccess, redirectFor, type Requirement } from './route-access';
import { useSession } from './session';

declare module 'vue-router' {
  interface RouteMeta {
    access?: Requirement;
  }
}

export const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/', component: () => import('./pages/Home.vue') },
    { path: '/login', component: () => import('./pages/Login.vue') },
    { path: '/forbidden', component: () => import('./pages/Forbidden.vue') },
    {
      path: '/billing',
      component: () => import('./pages/Billing.vue'),
      meta: { access: { permission: ['read', 'billing'] } },
    },
    {
      path: '/admin',
      component: () => import('./pages/AdminLayout.vue'),
      meta: { access: { roles: ['owner', 'admin'] } },
      // Children inherit: the guard checks every matched record.
      children: [{ path: 'users', component: () => import('./pages/AdminUsers.vue') }],
    },
  ],
});

router.beforeEach(async (to) => {
  const session = useSession();
  await session.ready;
  for (const record of to.matched) {
    const target = redirectFor(checkAccess(session.role.value, record.meta.access), to.fullPath);
    if (target) return target;
  }
  return true;
});
