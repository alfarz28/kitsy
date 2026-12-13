'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';

interface UrlTabsProps {
  /** Query parameter that stores the active tab, e.g. ?tab=billing */
  param?: string;
  tabs: { value: string; label: string }[];
  label: string;
}

/**
 * Tabs as links: the active tab lives in the URL, so it survives reloads, can be shared,
 * and the panel itself can be rendered by a Server Component from searchParams.
 */
export function UrlTabs({ param = 'tab', tabs, label }: UrlTabsProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = searchParams.get(param) ?? tabs[0].value;

  return (
    <nav aria-label={label} className="flex gap-4 border-b border-zinc-200 dark:border-zinc-800">
      {tabs.map((tab) => {
        const params = new URLSearchParams(searchParams);
        params.set(param, tab.value);
        const current = tab.value === active;
        return (
          <Link
            key={tab.value}
            href={`${pathname}?${params}`}
            scroll={false}
            aria-current={current ? 'page' : undefined}
            className={`-mb-px border-b-2 px-1 pb-2.5 pt-1 text-sm font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 ${
              current ? 'border-zinc-950 text-zinc-950 dark:border-zinc-50 dark:text-zinc-50' : 'border-transparent text-zinc-500 hover:text-zinc-900'
            }`}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}
