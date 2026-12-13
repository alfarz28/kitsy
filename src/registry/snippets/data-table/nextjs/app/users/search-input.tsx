'use client';

import { useEffect, useState } from 'react';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

/** Debounced search box that writes ?q= and resets pagination; the server page re-renders with results. */
export function SearchInput({ defaultValue }: { defaultValue: string }) {
  const [value, setValue] = useState(defaultValue);
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    if (value === (searchParams.get('q') ?? '')) return;
    const id = setTimeout(() => {
      const params = new URLSearchParams(searchParams);
      if (value) params.set('q', value);
      else params.delete('q');
      params.delete('page');
      router.replace(`${pathname}?${params}`, { scroll: false });
    }, 250);
    return () => clearTimeout(id);
  }, [value, pathname, router, searchParams]);

  return (
    <label className="block max-w-xs">
      <span className="sr-only">Search users</span>
      <input
        type="search"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder="Search users..."
        className="h-8 w-full rounded-md border border-zinc-200 bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-zinc-950 dark:border-zinc-800"
      />
    </label>
  );
}
