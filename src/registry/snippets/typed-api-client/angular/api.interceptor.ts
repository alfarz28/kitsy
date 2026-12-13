import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, retry, throwError, timeout, timer } from 'rxjs';

/**
 * provideHttpClient(withInterceptors([apiInterceptor]))
 * Adds a base URL, a timeout, retries idempotent requests on 502/503/504, and
 * sends 401s to sign in.
 */
export const apiInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const isRelative = !/^https?:\/\//.test(req.url);
  const request = isRelative ? req.clone({ url: `/api/${req.url.replace(/^\//, '')}`, setHeaders: { Accept: 'application/json' } }) : req;
  const idempotent = ['GET', 'HEAD', 'OPTIONS', 'PUT', 'DELETE'].includes(request.method);

  return next(request).pipe(
    timeout(10_000),
    retry({
      count: idempotent ? 2 : 0,
      delay: (err, attempt) => (err instanceof HttpErrorResponse && [502, 503, 504].includes(err.status) ? timer(300 * 2 ** attempt) : throwError(() => err)),
    }),
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse && err.status === 401) {
        router.navigate(['/login'], { queryParams: { callbackUrl: router.url } });
      }
      return throwError(() => err);
    }),
  );
};
