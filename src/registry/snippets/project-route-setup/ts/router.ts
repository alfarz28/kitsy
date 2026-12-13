import { NAV_ROUTES, ROUTES, routeList, type AppRouteConfig, type RouteAccess } from './routeList';

export interface RouteMatch {
  route: AppRouteConfig;
  params: Record<string, string>;
}

export interface RouterOptions {
  /** Element whose content is replaced on every navigation. */
  outlet: HTMLElement;
  /** Optional <ul> that is rebuilt from NAV_ROUTES. */
  nav?: HTMLElement;
  /** Current role, or null when signed out. Read on every navigation. */
  getRole?: () => 'admin' | 'member' | null;
}

const compiled = routeList.map((route) => {
  const keys: string[] = [];
  const pattern = route.path.replace(/:(\w+)/g, (_, key: string) => {
    keys.push(key);
    return '([^/]+)';
  });
  return { route, keys, regex: new RegExp(`^${pattern}/?$`) };
});

export function matchPath(pathname: string): RouteMatch | null {
  for (const { route, keys, regex } of compiled) {
    const m = regex.exec(pathname);
    if (m) return { route, params: Object.fromEntries(keys.map((k, i) => [k, decodeURIComponent(m[i + 1])])) };
  }
  return null;
}

export function canAccess(access: RouteAccess, role: 'admin' | 'member' | null): boolean {
  if (access === 'public') return true;
  if (!role) return false;
  return access === 'role:admin' ? role === 'admin' : true;
}

/** History API router: intercepts same-origin <a> clicks, handles back/forward, guards access. */
export function createRouter({ outlet, nav, getRole = () => null }: RouterOptions) {
  function renderNav(pathname: string) {
    if (!nav) return;
    const role = getRole();
    nav.innerHTML = NAV_ROUTES.filter((r) => canAccess(r.access, role))
      .map((r) => `<li><a href="${r.path}"${r.path === pathname ? ' aria-current="page"' : ''}>${r.label}</a></li>`)
      .join('');
  }

  function render() {
    const { pathname, search } = window.location;
    const match = matchPath(pathname);
    if (!match) {
      outlet.innerHTML = '<section class="page"><h1>Page not found</h1></section>';
      renderNav(pathname);
      return;
    }
    const role = getRole();
    if (!canAccess(match.route.access, role)) {
      if (!role) {
        navigate(`${ROUTES.LOGIN}?from=${encodeURIComponent(pathname + search)}`, true);
        return;
      }
      outlet.innerHTML = '<p role="alert">You do not have access to this page.</p>';
    } else {
      outlet.innerHTML = match.route.render(match.params);
      document.title = match.route.label;
    }
    renderNav(pathname);
  }

  function navigate(to: string, replace = false) {
    if (replace) history.replaceState(null, '', to);
    else history.pushState(null, '', to);
    render();
  }

  function onClick(event: MouseEvent) {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest('a');
    if (!link || link.target || link.hasAttribute('download') || link.origin !== window.location.origin) return;
    event.preventDefault();
    navigate(link.pathname + link.search);
  }

  document.addEventListener('click', onClick);
  window.addEventListener('popstate', render);
  render();

  return {
    navigate,
    refresh: render,
    destroy() {
      document.removeEventListener('click', onClick);
      window.removeEventListener('popstate', render);
    },
  };
}
