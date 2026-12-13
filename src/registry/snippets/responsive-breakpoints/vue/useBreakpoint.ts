import { computed, onBeforeUnmount, onMounted, readonly, ref } from 'vue';
import { isAtLeast, matchBreakpoint, watchBreakpoint, type Breakpoint } from './breakpoints';

/**
 * Reactive tier. Starts at `ssrTier` (also what Nuxt renders on the server) and switches to the
 * real value after mount, so server and client markup match during hydration.
 */
export function useBreakpoint(ssrTier: Breakpoint = 'xs') {
  const tier = ref<Breakpoint>(ssrTier);
  let stop: (() => void) | undefined;

  onMounted(() => {
    tier.value = matchBreakpoint(window.innerWidth);
    stop = watchBreakpoint((bp) => (tier.value = bp));
  });
  onBeforeUnmount(() => stop?.());

  return {
    tier: readonly(tier),
    up: (bp: Breakpoint) => computed(() => isAtLeast(tier.value, bp)),
    isMobile: computed(() => !isAtLeast(tier.value, 'md')),
    isDesktop: computed(() => isAtLeast(tier.value, 'lg')),
  };
}
