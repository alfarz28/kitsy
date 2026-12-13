import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { toSignal } from '@angular/core/rxjs-interop';
import { catchError, map, of, startWith, type Observable } from 'rxjs';

export interface Project {
  id: string;
  name: string;
}

export type Loadable<T> = { status: 'loading' } | { status: 'success'; data: T } | { status: 'error'; message: string };

@Injectable({ providedIn: 'root' })
export class ProjectsService {
  private readonly http = inject(HttpClient);

  list(q?: string): Observable<Loadable<Project[]>> {
    const params = q ? new HttpParams().set('q', q) : undefined;
    return this.http.get<Project[]>('projects', { params }).pipe(
      map((data) => ({ status: 'success', data }) as const),
      catchError((e: { name?: string; message?: string }) =>
        of({ status: 'error', message: e.name === 'TimeoutError' ? 'The server took too long to respond.' : (e.message ?? 'Request failed') } as const),
      ),
      startWith({ status: 'loading' } as const),
    );
  }

  /** Signal form for templates: projects = inject(ProjectsService).listSignal() */
  listSignal() {
    return toSignal(this.list(), { requireSync: true });
  }
}
