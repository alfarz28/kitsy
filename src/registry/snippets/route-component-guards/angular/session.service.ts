import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { isRole, type Role } from './rbac';

@Injectable({ providedIn: 'root' })
export class SessionService {
  private readonly http = inject(HttpClient);
  readonly currentRole = signal<Role | null>(null);
  private loaded?: Promise<Role | null>;

  /** Fetches the session once; later calls reuse the same promise. */
  role(): Promise<Role | null> {
    this.loaded ??= firstValueFrom(this.http.get<{ role?: unknown }>('/api/session'))
      .then((s) => (isRole(s.role) ? s.role : null))
      .catch(() => null)
      .then((role) => {
        this.currentRole.set(role);
        return role;
      });
    return this.loaded;
  }
}
