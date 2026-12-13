import { DOCUMENT } from '@angular/common';
import { DestroyRef, Injectable, computed, effect, inject, signal } from '@angular/core';

export type ThemePreference = 'light' | 'dark' | 'system';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly doc = inject(DOCUMENT);
  private readonly media = this.doc.defaultView!.matchMedia('(prefers-color-scheme: dark)');
  private readonly systemDark = signal(this.media.matches);

  readonly preference = signal<ThemePreference>(this.read());
  readonly resolved = computed(() => (this.preference() === 'system' ? (this.systemDark() ? 'dark' : 'light') : this.preference()));

  constructor() {
    const onMedia = (e: MediaQueryListEvent) => this.systemDark.set(e.matches);
    const onStorage = (e: StorageEvent) => e.key === 'theme' && this.preference.set(this.read());
    this.media.addEventListener('change', onMedia);
    this.doc.defaultView!.addEventListener('storage', onStorage);
    inject(DestroyRef).onDestroy(() => {
      this.media.removeEventListener('change', onMedia);
      this.doc.defaultView!.removeEventListener('storage', onStorage);
    });

    effect(() => {
      const root = this.doc.documentElement;
      root.classList.toggle('dark', this.resolved() === 'dark');
      root.style.colorScheme = this.resolved();
    });
  }

  set(pref: ThemePreference) {
    if (pref === 'system') localStorage.removeItem('theme');
    else localStorage.setItem('theme', pref);
    this.preference.set(pref);
  }

  private read(): ThemePreference {
    const v = localStorage.getItem('theme');
    return v === 'light' || v === 'dark' ? v : 'system';
  }
}
