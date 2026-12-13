import { useEffect, useMemo, useState, type MouseEvent } from 'react';
import { cn } from '@/lib/cn';
import { getLenis, prefersReducedMotion } from '@/lib/smooth-scroll';
import type { TocItem } from '@/features/docs/types';

const HEADER_OFFSET = 72;

/** Highlights the heading nearest the top of the viewport. */
function useActiveHeading(ids: string[]): string | null {
  const [active, setActive] = useState<string | null>(ids[0] ?? null);

  useEffect(() => {
    if (!ids.length || typeof IntersectionObserver === 'undefined') return;
    const visible = new Map<string, boolean>();
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) visible.set(e.target.id, e.isIntersecting);
        const first = ids.find((id) => visible.get(id));
        if (first) setActive(first);
      },
      // A band from just under the header to 60% down the screen.
      { rootMargin: `-${HEADER_OFFSET}px 0px -40% 0px`, threshold: 0 },
    );
    const els = ids.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);
    els.forEach((el) => observer.observe(el));
    setActive(ids[0]);
    return () => observer.disconnect();
  }, [ids]);

  return active;
}

export function scrollToHeading(id: string) {
  const el = document.getElementById(id);
  if (!el) return;
  const lenis = getLenis();
  if (lenis) lenis.scrollTo(el, { offset: -HEADER_OFFSET, immediate: prefersReducedMotion() });
  else el.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth', block: 'start' });
  history.replaceState(null, '', `#${id}`);
}

export function OnThisPage({ items }: { items: TocItem[] }) {
  const joined = items.map((i) => i.id).join('|');
  // Recreate the observer only when the heading list changes, not on every render.
  const ids = useMemo(() => (joined ? joined.split('|') : []), [joined]);
  const active = useActiveHeading(ids);

  const onClick = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    scrollToHeading(id);
  };

  if (!items.length) return null;
  return (
    <nav aria-labelledby="toc-title">
      <p id="toc-title" className="mb-2 text-[13px] font-semibold text-foreground">On This Page</p>
      <ul className="grid gap-0.5 border-l border-border">
        {items.map((item) => {
          const current = item.id === active;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={(e) => onClick(e, item.id)}
                aria-current={current ? 'location' : undefined}
                className={cn(
                  'focus-ring -ml-px block border-l py-1 pr-1 text-[12.5px] leading-5 transition-colors',
                  item.depth === 3 ? 'pl-6' : 'pl-3',
                  current ? 'border-foreground font-medium text-foreground' : 'border-transparent text-muted-foreground hover:text-foreground',
                )}
              >
                {item.text}
              </a>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

