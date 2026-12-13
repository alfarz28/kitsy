import type { CategoryId, ModuleDefinition, StackId } from './types';
import { CATEGORIES } from './categories';
import { getStack } from './stacks';
import type { SearchField } from '@/lib/search';
import { rankItems } from '@/lib/search';

import buttonStyles from './modules/tokens/button-styles';
import shadowElevation from './modules/tokens/shadow-elevation';
import surfaceGlassRings from './modules/tokens/surface-glass-rings';
import inputsFormControls from './modules/components/inputs-form-controls';
import cards from './modules/components/cards';
import badgesStatusPills from './modules/components/badges-status-pills';
import modalsDialogs from './modules/components/modals-dialogs';
import tabs from './modules/components/tabs';
import dataTable from './modules/components/data-table';
import alertsToasts from './modules/components/alerts-toasts';
import navbarTemplates from './modules/layouts/navbar-templates';
import sidebarShell from './modules/layouts/sidebar-shell';
import authSplitLayout from './modules/layouts/auth-split-layout';
import footerTemplates from './modules/layouts/footer-templates';
import loginPage from './modules/pages/login-page';
import registerPage from './modules/pages/register-page';
import forgotResetPassword from './modules/pages/forgot-reset-password';
import pricingTable from './modules/pages/pricing-table';
import emptyErrorPages from './modules/pages/empty-error-pages';
import settingsProfileShell from './modules/pages/settings-profile-shell';
import rbacPermissionEngine from './modules/rbac/rbac-permission-engine';
import routeComponentGuards from './modules/rbac/route-component-guards';
import backendRbacMiddleware from './modules/rbac/backend-rbac-middleware';
import rbacDatabaseSchema from './modules/rbac/rbac-database-schema';
import typedApiClient from './modules/utilities/typed-api-client';
import formValidation from './modules/utilities/form-validation';
import darkModeManager from './modules/utilities/dark-mode-manager';
import projectRouteSetup from './modules/utilities/project-route-setup';
import chartsAnalytics from './modules/components/charts-analytics';
import responsiveBreakpoints from './modules/tokens/responsive-breakpoints';
import googleOAuthSetup from './modules/rbac/google-oauth-setup';

/** Catalog order: grouped by category order, then by position in this list. */
export const ALL_MODULES: ModuleDefinition[] = [
  buttonStyles,
  shadowElevation,
  surfaceGlassRings,
  inputsFormControls,
  cards,
  badgesStatusPills,
  modalsDialogs,
  tabs,
  dataTable,
  alertsToasts,
  navbarTemplates,
  sidebarShell,
  authSplitLayout,
  footerTemplates,
  loginPage,
  registerPage,
  forgotResetPassword,
  pricingTable,
  emptyErrorPages,
  settingsProfileShell,
  rbacPermissionEngine,
  routeComponentGuards,
  backendRbacMiddleware,
  rbacDatabaseSchema,
  typedApiClient,
  formValidation,
  darkModeManager,
  projectRouteSetup,
  chartsAnalytics,
  responsiveBreakpoints,
  googleOAuthSetup,
].sort((a, b) => categoryOrder(a.category) - categoryOrder(b.category));

function categoryOrder(id: CategoryId): number {
  return CATEGORIES.find((c) => c.id === id)?.order ?? 99;
}

const BY_SLUG = new Map(ALL_MODULES.map((m) => [m.slug, m]));

export function getModule(slug: string): ModuleDefinition | undefined {
  return BY_SLUG.get(slug);
}

export function moduleStacks(module: ModuleDefinition): StackId[] {
  return module.snippets.map((s) => s.stack);
}

export function modulesInCategory(category: CategoryId): ModuleDefinition[] {
  return ALL_MODULES.filter((m) => m.category === category);
}

export function moduleSearchFields(module: ModuleDefinition): SearchField[] {
  return [
    { text: module.title, weight: 3 },
    { text: module.slug, weight: 2.5 },
    { text: module.tags.join(' '), weight: 2 },
    { text: module.summary, weight: 1 },
    { text: module.snippets.map((s) => `${getStack(s.stack).label} ${s.stack}`).join(' '), weight: 1.2 },
  ];
}

export interface ModuleFilter {
  category?: CategoryId | null;
  stack?: StackId | null;
  query?: string;
}

export function filterModules({ category, stack, query }: ModuleFilter, source: ModuleDefinition[] = ALL_MODULES): ModuleDefinition[] {
  const narrowed = source.filter(
    (m) => (!category || m.category === category) && (!stack || moduleStacks(m).includes(stack)),
  );
  return rankItems(narrowed, query ?? '', moduleSearchFields);
}

export function adjacentModules(slug: string): { prev?: ModuleDefinition; next?: ModuleDefinition } {
  const i = ALL_MODULES.findIndex((m) => m.slug === slug);
  if (i === -1) return {};
  return { prev: ALL_MODULES[i - 1], next: ALL_MODULES[i + 1] };
}

export const TEMPLATE_MODULES = ALL_MODULES.filter((m) => m.isTemplate);

export function defaultControlValues(module: ModuleDefinition): Record<string, string | boolean> {
  return Object.fromEntries(module.controls.map((c) => [c.key, c.defaultValue]));
}
