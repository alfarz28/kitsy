import { Injectable, signal } from '@angular/core';

export type ToastTone = 'info' | 'success' | 'warning' | 'error';

export interface Toast {
  id: number;
  tone: ToastTone;
  title: string;
  description?: string;
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly items = signal<Toast[]>([]);
  private readonly timers = new Map<number, ReturnType<typeof setTimeout>>();
  private nextId = 1;

  readonly toasts = this.items.asReadonly();

  show(tone: ToastTone, title: string, description?: string, duration = tone === 'error' ? 0 : 5000): number {
    const id = this.nextId++;
    this.items.update((all) => [...all, { id, tone, title, description }].slice(-4));
    if (duration > 0) this.timers.set(id, setTimeout(() => this.dismiss(id), duration));
    return id;
  }

  success(title: string, description?: string) {
    return this.show('success', title, description);
  }

  error(title: string, description?: string) {
    return this.show('error', title, description);
  }

  dismiss(id: number): void {
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
    this.items.update((all) => all.filter((t) => t.id !== id));
  }

  /** Pause auto-dismiss while hovered or focused. */
  hold(id: number): void {
    clearTimeout(this.timers.get(id));
    this.timers.delete(id);
  }

  release(id: number): void {
    if (this.items().some((t) => t.id === id) && !this.timers.has(id)) {
      this.timers.set(id, setTimeout(() => this.dismiss(id), 3000));
    }
  }
}
