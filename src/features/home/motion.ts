import { useEffect, useLayoutEffect, useRef, type RefObject } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { canUseDom, ensureGsap, prefersReducedMotion } from '@/lib/smooth-scroll';

const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

const motionAllowed = () => canUseDom() && !prefersReducedMotion();

/** Staggered fade-up for `[data-hero-item]` children on first paint. */
export function useHeroEntrance(scope: RefObject<HTMLElement | null>) {
  useIsoLayoutEffect(() => {
    if (!scope.current || !motionAllowed()) return;
    const gsap = ensureGsap();
    const ctx = gsap.context(() => {
      gsap.from('[data-hero-item]', { y: 18, opacity: 0, duration: 0.65, ease: 'power3.out', stagger: 0.08 });
    }, scope);
    return () => ctx.revert();
  }, [scope]);
}

/** Reveals `[data-reveal]` children in batches as they scroll into view. */
export function useScrollReveal(scope: RefObject<HTMLElement | null>) {
  useIsoLayoutEffect(() => {
    if (!scope.current || !motionAllowed()) return;
    const gsap = ensureGsap();
    const ctx = gsap.context(() => {
      const items = gsap.utils.toArray<HTMLElement>('[data-reveal]');
      gsap.set(items, { opacity: 0, y: 16 });
      ScrollTrigger.batch(items, {
        start: 'top 90%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.6, ease: 'power3.out', stagger: 0.06, overwrite: true }),
      });
    }, scope);
    return () => ctx.revert();
  }, [scope]);
}

/** Re-plays a short stagger on the element's children whenever `key` changes (not on mount). */
export function useSwapTransition(target: RefObject<HTMLElement | null>, key: string) {
  const first = useRef(true);
  useIsoLayoutEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (!target.current || !motionAllowed()) return;
    const gsap = ensureGsap();
    const tween = gsap.fromTo(
      Array.from(target.current.children),
      { opacity: 0, y: 10 },
      { opacity: 1, y: 0, duration: 0.4, ease: 'power2.out', stagger: 0.05, clearProps: 'opacity,transform' },
    );
    return () => {
      tween.kill();
    };
  }, [key, target]);
}
