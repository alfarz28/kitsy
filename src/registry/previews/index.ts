import type { ComponentType } from 'react';
import type { PreviewProps } from '../types';

import { ButtonStylesPreview } from './tokens/ButtonStylesPreview';
import { ShadowElevationPreview } from './tokens/ShadowElevationPreview';
import { SurfaceGlassRingsPreview } from './tokens/SurfaceGlassRingsPreview';
import { InputsFormControlsPreview } from './components/InputsFormControlsPreview';
import { CardsPreview } from './components/CardsPreview';
import { BadgesStatusPillsPreview } from './components/BadgesStatusPillsPreview';
import { ModalsDialogsPreview } from './components/ModalsDialogsPreview';
import { TabsPreview } from './components/TabsPreview';
import { DataTablePreview } from './components/DataTablePreview';
import { AlertsToastsPreview } from './components/AlertsToastsPreview';
import { NavbarTemplatesPreview } from './layouts/NavbarTemplatesPreview';
import { SidebarShellPreview } from './layouts/SidebarShellPreview';
import { AuthSplitLayoutPreview } from './layouts/AuthSplitLayoutPreview';
import { FooterTemplatesPreview } from './layouts/FooterTemplatesPreview';
import { LoginPagePreview } from './pages/LoginPagePreview';
import { RegisterPagePreview } from './pages/RegisterPagePreview';
import { ForgotResetPasswordPreview } from './pages/ForgotResetPasswordPreview';
import { PricingTablePreview } from './pages/PricingTablePreview';
import { EmptyErrorPagesPreview } from './pages/EmptyErrorPagesPreview';
import { SettingsProfileShellPreview } from './pages/SettingsProfileShellPreview';
import { RbacPermissionEnginePreview } from './rbac/RbacPermissionEnginePreview';
import { RouteComponentGuardsPreview } from './rbac/RouteComponentGuardsPreview';
import { BackendRbacMiddlewarePreview } from './rbac/BackendRbacMiddlewarePreview';
import { RbacDatabaseSchemaPreview } from './rbac/RbacDatabaseSchemaPreview';
import { TypedApiClientPreview } from './utilities/TypedApiClientPreview';
import { FormValidationPreview } from './utilities/FormValidationPreview';
import { DarkModeManagerPreview } from './utilities/DarkModeManagerPreview';
import { ProjectRouteSetupPreview } from './utilities/ProjectRouteSetupPreview';
import { ChartsAnalyticsPreview } from './components/ChartsAnalyticsPreview';
import { ResponsiveBreakpointsPreview } from './tokens/ResponsiveBreakpointsPreview';
import { GoogleOAuthSetupPreview } from './rbac/GoogleOAuthSetupPreview';

export const PREVIEWS: Record<string, ComponentType<PreviewProps>> = {
  'button-styles': ButtonStylesPreview,
  'shadow-elevation': ShadowElevationPreview,
  'surface-glass-rings': SurfaceGlassRingsPreview,
  'inputs-form-controls': InputsFormControlsPreview,
  cards: CardsPreview,
  'badges-status-pills': BadgesStatusPillsPreview,
  'modals-dialogs': ModalsDialogsPreview,
  tabs: TabsPreview,
  'data-table': DataTablePreview,
  'alerts-toasts': AlertsToastsPreview,
  'navbar-templates': NavbarTemplatesPreview,
  'sidebar-shell': SidebarShellPreview,
  'auth-split-layout': AuthSplitLayoutPreview,
  'footer-templates': FooterTemplatesPreview,
  'login-page': LoginPagePreview,
  'register-page': RegisterPagePreview,
  'forgot-reset-password': ForgotResetPasswordPreview,
  'pricing-table': PricingTablePreview,
  'empty-error-pages': EmptyErrorPagesPreview,
  'settings-profile-shell': SettingsProfileShellPreview,
  'rbac-permission-engine': RbacPermissionEnginePreview,
  'route-component-guards': RouteComponentGuardsPreview,
  'backend-rbac-middleware': BackendRbacMiddlewarePreview,
  'rbac-database-schema': RbacDatabaseSchemaPreview,
  'typed-api-client': TypedApiClientPreview,
  'form-validation': FormValidationPreview,
  'dark-mode-manager': DarkModeManagerPreview,
  'project-route-setup': ProjectRouteSetupPreview,
  'charts-analytics': ChartsAnalyticsPreview,
  'responsive-breakpoints': ResponsiveBreakpointsPreview,
  'google-oauth-setup': GoogleOAuthSetupPreview,
};

function MissingPreview() {
  return null;
}

export function getPreview(slug: string): ComponentType<PreviewProps> {
  return PREVIEWS[slug] ?? MissingPreview;
}
