import { useEffect, useLayoutEffect, type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { resetScroll, startSmoothScroll } from '@/lib/smooth-scroll';

// useLayoutEffect warns during server rendering; fall back to useEffect there.
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** Mounts Lenis for the app shell and resets scroll on every route change. */
export function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();

  useEffect(() => startSmoothScroll(), []);

  useIsoLayoutEffect(() => {
    resetScroll();
  }, [pathname]);

  return <>{children}</>;
}
