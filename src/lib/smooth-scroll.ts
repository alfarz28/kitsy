import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

let registered = false;
let lenis: Lenis | null = null;
let lockCount = 0;

/** True only in a real browser. Vitest (node) and renderToString have no window/matchMedia. */
export function canUseDom(): boolean {
  return typeof window !== 'undefined' && typeof document !== 'undefined' && typeof window.matchMedia === 'function';
}

export function prefersReducedMotion(): boolean {
  return canUseDom() && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Registers ScrollTrigger once. Safe to call from any effect. */
export function ensureGsap(): typeof gsap {
  if (!registered && canUseDom()) {
    gsap.registerPlugin(ScrollTrigger);
    registered = true;
  }
  return gsap;
}

function onTick(time: number) {
  lenis?.raf(time * 1000);
}

/**
 * Starts Lenis and drives it from the GSAP ticker so ScrollTrigger and the
 * smoothed scroll position never drift apart. Returns a teardown function.
 * With reduced motion requested, Lenis is skipped and native scrolling stays.
 */
export function startSmoothScroll(): () => void {
  if (!canUseDom()) return () => {};
  ensureGsap();
  if (prefersReducedMotion() || lenis) return () => {};

  const instance = new Lenis({
    duration: 1.05,
    smoothWheel: true,
    touchMultiplier: 1.5,
    // Code panels, sidebars and dropdown menus keep their own native scroll.
    allowNestedScroll: true,
  });
  lenis = instance;
  instance.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);
  if (lockCount > 0) instance.stop();

  return () => {
    gsap.ticker.remove(onTick);
    gsap.ticker.lagSmoothing(500, 33);
    instance.destroy();
    if (lenis === instance) lenis = null;
  };
}

/** Jumps to the top without animation, then lets ScrollTrigger re-measure the new page. */
export function resetScroll(): void {
  if (!canUseDom()) return;
  if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
  else window.scrollTo(0, 0);
  if (registered) requestAnimationFrame(() => ScrollTrigger.refresh());
}

/**
 * Pauses page scrolling while an overlay (command palette, drawer) is open.
 * Counted, so two overlays never re-enable scroll early. Returns the release.
 */
export function lockScroll(): () => void {
  if (!canUseDom()) return () => {};
  lockCount += 1;
  lenis?.stop();
  const overflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  let released = false;
  return () => {
    if (released) return;
    released = true;
    lockCount = Math.max(0, lockCount - 1);
    document.body.style.overflow = overflow;
    if (lockCount === 0) lenis?.start();
  };
}

export function getLenis(): Lenis | null {
  return lenis;
}
