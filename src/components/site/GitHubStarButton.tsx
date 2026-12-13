import { useEffect, useState } from 'react';
import { SITE_CONFIG } from '@/config/site';
import { cn } from '@/lib/cn';

const CACHE_KEY = `kitsy:gh-stars:${SITE_CONFIG.githubRepo}`;
const TTL_MS = 60 * 60 * 1000;

export function formatStars(n: number): string {
  if (n < 1000) return String(n);
  const k = n / 1000;
  return `${k >= 100 ? Math.round(k) : k.toFixed(1).replace(/\.0$/, '')}k`;
}

function readCache(): number | null {
  try {
    const raw = sessionStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { stars, at } = JSON.parse(raw) as { stars: number; at: number };
    return typeof stars === 'number' && Date.now() - at < TTL_MS ? stars : null;
  } catch {
    return null;
  }
}

export function GitHubMark({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden focusable="false">
      <path d="M12 .5a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.2c-3.3.7-4-1.4-4-1.4-.6-1.4-1.4-1.8-1.4-1.8-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.8 1.3 3.5 1 .1-.8.4-1.3.7-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.2.5-2.3 1.2-3.1-.1-.4-.5-1.6.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0C17.3 4.7 18.3 5 18.3 5c.7 1.6.2 2.8.1 3.2.8.8 1.2 1.9 1.2 3.1 0 4.6-2.8 5.6-5.5 5.9.4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .5Z" />
    </svg>
  );
}

/**
 * GitHub link with the live star count. Fetched once per session (cached in sessionStorage
 * for an hour), aborted on unmount. Any failure falls back to SITE_CONFIG.fallbackStars,
 * and with no count to show (none yet, zero, or offline) the button reads "Star".
 */
export function GitHubStarButton({ className }: { className?: string }) {
  const [stars, setStars] = useState<number | null>(SITE_CONFIG.fallbackStars);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const cached = readCache();
    if (cached !== null) {
      setStars(cached);
      return;
    }
    const controller = new AbortController();
    fetch(`https://api.github.com/repos/${SITE_CONFIG.githubRepo}`, { signal: controller.signal, headers: { Accept: 'application/vnd.github+json' } })
      .then((r) => (r.ok ? (r.json() as Promise<{ stargazers_count?: number }>) : null))
      .then((data) => {
        if (typeof data?.stargazers_count !== 'number') return;
        setStars(data.stargazers_count);
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ stars: data.stargazers_count, at: Date.now() }));
        } catch {
          // Storage unavailable: the count is simply fetched again next visit.
        }
      })
      .catch(() => {
        // Offline, rate-limited or aborted: keep the fallback.
      });
    return () => controller.abort();
  }, []);

  const showCount = stars !== null && stars > 0;
  const label = showCount ? `Star Kitsy on GitHub, ${stars.toLocaleString('en-US')} stars` : 'Star Kitsy on GitHub';
  return (
    <a
      href={SITE_CONFIG.githubUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      title={label}
      className={cn(
        'focus-ring inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-[13px] font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
        className,
      )}
    >
      <GitHubMark size={16} />
      {showCount ? <span className="tabular-nums">{formatStars(stars)}</span> : <span className="hidden xl:inline">Star</span>}
    </a>
  );
}
