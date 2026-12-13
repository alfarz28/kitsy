import type { DocPage } from './types';
import { introduction } from './content/introduction';
import { installation } from './content/installation';
import { responsiveBreakpoints } from './content/responsive-breakpoints';
import { googleOAuth } from './content/google-oauth';
import { rbac } from './content/rbac';
import { theming } from './content/theming';

/** Sidebar and pagination order. */
export const DOC_PAGES: DocPage[] = [introduction, installation, responsiveBreakpoints, googleOAuth, rbac, theming];

export const docHref = (page: DocPage) => (page.path ? `/docs/${page.path}` : '/docs');

export function getDoc(path: string | undefined): DocPage | undefined {
  const key = path ?? '';
  return DOC_PAGES.find((p) => p.path === key || p.slug === key);
}

export function adjacentDocs(page: DocPage): { prev?: DocPage; next?: DocPage } {
  const i = DOC_PAGES.indexOf(page);
  return { prev: DOC_PAGES[i - 1], next: DOC_PAGES[i + 1] };
}
