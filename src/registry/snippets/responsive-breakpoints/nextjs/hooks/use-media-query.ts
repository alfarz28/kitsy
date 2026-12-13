'use client';

import { useCallback, useSyncExternalStore } from 'react';

/**
 * Subscribes to a media query. On the server (and during hydration) it returns `serverValue`,
 * so pick the value that matches your server-rendered layout to avoid a mismatch.
 */
export function useMediaQuery(query: string, serverValue = false): boolean {
  const subscribe = useCallback(
    (notify: () => void) => {
      const list = window.matchMedia(query);
      list.addEventListener('change', notify);
      return () => list.removeEventListener('change', notify);
    },
    [query],
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => serverValue,
  );
}
