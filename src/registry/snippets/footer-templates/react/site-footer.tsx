type SystemStatus = 'operational' | 'degraded' | 'outage';

interface FooterGroup {
  title: string;
  links: { href: string; label: string }[];
}

interface SiteFooterProps {
  variant?: 'minimal' | 'columns';
  groups?: FooterGroup[];
  /** Pass the value from your status provider; omit to hide the indicator. */
  status?: SystemStatus;
  statusHref?: string;
}

const STATUS_LABEL: Record<SystemStatus, string> = {
  operational: 'All systems normal',
  degraded: 'Degraded performance',
  outage: 'Service outage',
};

const STATUS_DOT: Record<SystemStatus, string> = {
  operational: 'bg-emerald-500',
  degraded: 'bg-amber-500',
  outage: 'bg-red-500',
};

export function SiteFooter({ variant = 'minimal', groups = [], status, statusHref = '/status' }: SiteFooterProps) {
  const year = new Date().getFullYear();

  const statusLink = status && (
    <a href={statusHref} className="inline-flex items-center gap-2 text-sm text-zinc-600 hover:text-zinc-950 dark:text-zinc-400 dark:hover:text-zinc-50">
      <span className={`h-2 w-2 rounded-full ${STATUS_DOT[status]}`} aria-hidden />
      {STATUS_LABEL[status]}
    </a>
  );

  if (variant === 'minimal') {
    return (
      <footer className="border-t border-zinc-200 dark:border-zinc-800">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-6 text-sm text-zinc-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {year} Acme</p>
          <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-2">
            <a href="/privacy" className="hover:text-zinc-950 dark:hover:text-zinc-50">Privacy</a>
            <a href="/terms" className="hover:text-zinc-950 dark:hover:text-zinc-50">Terms</a>
            <a href="mailto:support@example.com" className="hover:text-zinc-950 dark:hover:text-zinc-50">Contact</a>
          </nav>
          {statusLink}
        </div>
      </footer>
    );
  }

  return (
    <footer className="border-t border-zinc-200 dark:border-zinc-800">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 md:grid-cols-[1.5fr_repeat(auto-fit,minmax(8rem,1fr))]">
        <div className="space-y-3">
          <p className="text-sm font-semibold">Acme</p>
          <p className="max-w-xs text-sm text-zinc-500">One-line description of what your product does.</p>
          {statusLink}
        </div>
        {groups.map((g) => (
          <nav key={g.title} aria-label={g.title}>
            <p className="text-sm font-medium">{g.title}</p>
            <ul className="mt-3 space-y-2 text-sm text-zinc-500">
              {g.links.map((l) => (
                <li key={l.href}><a href={l.href} className="hover:text-zinc-950 dark:hover:text-zinc-50">{l.label}</a></li>
              ))}
            </ul>
          </nav>
        ))}
      </div>
      <div className="border-t border-zinc-200 dark:border-zinc-800">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs text-zinc-500">© {year} Acme. All rights reserved.</p>
      </div>
    </footer>
  );
}
