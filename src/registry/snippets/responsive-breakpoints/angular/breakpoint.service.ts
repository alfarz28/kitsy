import { Injectable, PLATFORM_ID, computed, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable, of } from 'rxjs';
import { isAtLeast, matchBreakpoint, watchBreakpoint, type Breakpoint } from './breakpoints';

/** Active tier as a signal. On the server it stays at `xs` (mobile-first markup). */
@Injectable({ providedIn: 'root' })
export class BreakpointService {
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));

  private readonly tier$: Observable<Breakpoint> = this.browser
    ? new Observable<Breakpoint>((subscriber) => watchBreakpoint((bp) => subscriber.next(bp)))
    : of<Breakpoint>('xs');

  readonly tier = toSignal(this.tier$, { initialValue: this.browser ? matchBreakpoint(window.innerWidth) : 'xs' });
  readonly isMobile = computed(() => !isAtLeast(this.tier(), 'md'));
  readonly isDesktop = computed(() => isAtLeast(this.tier(), 'lg'));

  /** `bp.up('lg')()` inside templates or computed(). */
  up(target: Breakpoint) {
    return computed(() => isAtLeast(this.tier(), target));
  }
}
