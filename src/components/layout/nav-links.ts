export interface NavItem {
  to: string;
  label: string;
  /** Extra path prefixes that also mark this item active. */
  match?: string[];
  end?: boolean;
}

export const PRIMARY_NAV: NavItem[] = [
  { to: '/', label: 'Home', end: true },
  { to: '/docs', label: 'Docs' },
  { to: '/modules', label: 'Components' },
  { to: '/templates', label: 'Templates' },
  { to: '/charts', label: 'Charts' },
  { to: '/studio/starter', label: 'Starter' },
  { to: '/studio/rbac', label: 'Studios', match: ['/studio/rbac', '/studio/tokens'] },
];

export function isNavActive(item: NavItem, pathname: string): boolean {
  if (item.end) return pathname === item.to;
  const prefixes = item.match ?? [item.to];
  return prefixes.some((p) => pathname === p || pathname.startsWith(`${p}/`));
}
