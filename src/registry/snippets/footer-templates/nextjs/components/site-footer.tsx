import Link from 'next/link';

type SystemStatus = 'operational' | 'degraded' | 'outage';

/**
 * Server component. Reads the status from your provider's public JSON and
 * caches it for 60s. Replace STATUS_URL with your Statuspage, Better Stack, etc.
 */
const STATUS_URL = process.env.STATUS_JSON_URL;

async function getStatus(): Promise<SystemStatus | null> {
  if (!STATUS_URL) return null;
  try {
    const res = await fetch(STATUS_URL, { next: { revalidate: 60 } });
    if (!res.ok) return null;
    const data: { status?: { indicator?: string } } = await res.json();
    const indicator = data.status?.indicator;
    if (indicator === 'none') return 'operational';
    if (indicator === 'minor') return 'degraded';
    return indicator ? 'outage' : null;
  } catch {
    return null;
  }
}

const LABEL: Record<SystemStatus, string> = { operational: 'All systems normal', degraded: 'Degraded performance', outage: 'Service outage' };
const DOT: Record<SystemStatus, string> = { operational: 'bg-emerald-500', degraded: 'bg-amber-500', outage: 'bg-red-500' };

const GROUPS = [
  { title: 'Product', links: [{ href: '/pricing', label: 'Pricing' }, { href: '/changelog', label: 'Changelog' }] },
  { title: 'Developers', links: [{ href: '/docs', label: 'Docs' }, { href: '/docs/api', label: 'API reference' }] },
  { title: 'Legal', links: [{ href: '/privacy', label: 'Privacy' }, { href: '/terms', label: 'Terms' }] },
];

export async function SiteFooter() {
  const status = await getStatus();

  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
        <div className="space-y-3">
          <p className="text-sm font-semibold">Acme</p>
          {status && (
            <Link href="/status" className="inline-flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
              <span className={`h-2 w-2 rounded-full ${DOT[status]}`} aria-hidden />
              {LABEL[status]}
            </Link>
          )}
        </div>
        {GROUPS.map((g) => (
          <nav key={g.title} aria-label={g.title}>
            <p className="text-sm font-medium">{g.title}</p>
            <ul className="mt-3 space-y-2 text-sm text-zinc-500">
              {g.links.map((l) => (
                <li key={l.href}><Link href={l.href} className="hover:text-zinc-950 dark:hover:text-zinc-50">{l.label}</Link></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
    </footer>
  );
}
