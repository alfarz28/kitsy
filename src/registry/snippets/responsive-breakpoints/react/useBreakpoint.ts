import { useSyncExternalStore } from 'react';
import { isAtLeast, matchBreakpoint, upQuery, watchBreakpoint, type Breakpoint } from './breakpoints';
import { useMediaQuery } from './useMediaQuery';

function subscribe(notify: () => void) {
  return watchBreakpoint(() => notify());
}

/** Active tier, e.g. 'md'. `serverTier` is used for SSR and the first hydration pass. */
export function useBreakpoint(serverTier: Breakpoint = 'xs'): Breakpoint {
  return useSyncExternalStore(
    subscribe,
    () => matchBreakpoint(window.innerWidth),
    () => serverTier,
  );
}

/** `const isDesktop = useBreakpointUp('lg')` */
export function useBreakpointUp(bp: Breakpoint, serverValue = false): boolean {
  return useMediaQuery(upQuery(bp), serverValue);
}

export { isAtLeast };
