import { useCallback, useEffect, useRef, useState } from 'react';
import { createApiClient, type ApiError, type ApiResult } from './api-client';

export const api = createApiClient({
  baseUrl: '/api',
  onUnauthorized: () => window.location.assign(`/login?callbackUrl=${encodeURIComponent(location.pathname)}`),
});

type State<T> =
  | { status: 'idle' | 'loading'; data?: T; error?: undefined }
  | { status: 'success'; data: T; error?: undefined }
  | { status: 'error'; data?: T; error: ApiError };

/**
 * Runs a request on mount and whenever deps change, cancelling the previous one.
 * Keeps the last good data while refetching so the UI does not flash empty.
 */
export function useApi<T>(run: (signal: AbortSignal) => Promise<ApiResult<T>>, deps: readonly unknown[]) {
  const [state, setState] = useState<State<T>>({ status: 'idle' });
  const runRef = useRef(run);
  runRef.current = run;
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setState((s) => ({ status: 'loading', data: s.data }));
    runRef.current(controller.signal).then((result) => {
      if (controller.signal.aborted) return;
      setState((s) => (result.ok ? { status: 'success', data: result.data } : { status: 'error', error: result.error, data: s.data }));
    });
    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce]);

  const refetch = useCallback(() => setNonce((n) => n + 1), []);
  return { ...state, refetch };
}
