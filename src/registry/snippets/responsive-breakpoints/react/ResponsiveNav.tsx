import { useBreakpoint, useBreakpointUp } from './useBreakpoint';

/** Prefer CSS for layout; reach for the hooks when the component tree itself changes. */
export function ResponsiveNav({ links }: { links: { href: string; label: string }[] }) {
  const isDesktop = useBreakpointUp('lg');
  const tier = useBreakpoint();

  if (!isDesktop) {
    return (
      <details className="mobile-nav">
        <summary>Menu</summary>
        <ul>
          {links.map((l) => (
            <li key={l.href}>
              <a href={l.href}>{l.label}</a>
            </li>
          ))}
        </ul>
      </details>
    );
  }

  return (
    <nav aria-label="Main" data-tier={tier}>
      {links.map((l) => (
        <a key={l.href} href={l.href}>
          {l.label}
        </a>
      ))}
    </nav>
  );
}
