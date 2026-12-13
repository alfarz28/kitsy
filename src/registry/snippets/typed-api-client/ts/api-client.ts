/**
 * Typed fetch wrapper: base URL, JSON, timeouts, abort, typed errors and a
 * Result-style return so callers must handle failure explicitly.
 */

export type ApiErrorKind = 'http' | 'network' | 'timeout' | 'aborted' | 'parse';

export class ApiError extends Error {
  constructor(
    readonly kind: ApiErrorKind,
    message: string,
    readonly status?: number,
    /** Parsed problem+json or JSON error body, when the server sent one. */
    readonly body?: unknown,
  ) {
    super(message);
    this.name = 'ApiError';
  }

  get isUnauthorized() {
    return this.status === 401;
  }
}

export type ApiResult<T> = { ok: true; data: T; status: number } | { ok: false; error: ApiError };

export interface ClientOptions {
  baseUrl: string;
  timeoutMs?: number;
  /** Called before every request, e.g. to attach a bearer token. */
  getHeaders?: () => HeadersInit | Promise<HeadersInit>;
  /** Called once per 401 so the app can redirect to sign in. */
  onUnauthorized?: (error: ApiError) => void;
}

export interface RequestOptions {
  query?: Record<string, string | number | boolean | undefined>;
  body?: unknown;
  signal?: AbortSignal;
  timeoutMs?: number;
  headers?: HeadersInit;
}

type Method = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';

export function createApiClient({ baseUrl, timeoutMs = 10_000, getHeaders, onUnauthorized }: ClientOptions) {
  async function request<T>(method: Method, path: string, opts: RequestOptions = {}): Promise<ApiResult<T>> {
    const url = new URL(path.replace(/^\//, ''), baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`);
    for (const [k, v] of Object.entries(opts.query ?? {})) if (v !== undefined) url.searchParams.set(k, String(v));

    const timeout = AbortSignal.timeout(opts.timeoutMs ?? timeoutMs);
    const signal = opts.signal ? AbortSignal.any([opts.signal, timeout]) : timeout;

    const headers = new Headers(await getHeaders?.());
    new Headers(opts.headers).forEach((v, k) => headers.set(k, v));
    headers.set('Accept', 'application/json');
    if (opts.body !== undefined) headers.set('Content-Type', 'application/json');

    let res: Response;
    try {
      res = await fetch(url, { method, headers, signal, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) });
    } catch (e) {
      if (timeout.aborted) return { ok: false, error: new ApiError('timeout', `Request timed out after ${opts.timeoutMs ?? timeoutMs} ms`) };
      if (opts.signal?.aborted) return { ok: false, error: new ApiError('aborted', 'Request was cancelled') };
      return { ok: false, error: new ApiError('network', e instanceof Error ? e.message : 'Network error') };
    }

    const text = await res.text();
    let parsed: unknown = undefined;
    if (text) {
      try {
        parsed = JSON.parse(text);
      } catch {
        if (res.ok) return { ok: false, error: new ApiError('parse', 'Response was not valid JSON', res.status) };
      }
    }

    if (!res.ok) {
      const detail = (parsed as { detail?: string; message?: string } | undefined)?.detail ?? (parsed as { message?: string } | undefined)?.message;
      const error = new ApiError('http', detail ?? `${res.status} ${res.statusText}`, res.status, parsed);
      if (res.status === 401) onUnauthorized?.(error);
      return { ok: false, error };
    }
    return { ok: true, data: parsed as T, status: res.status };
  }

  return {
    get: <T>(path: string, opts?: Omit<RequestOptions, 'body'>) => request<T>('GET', path, opts),
    post: <T>(path: string, body?: unknown, opts?: RequestOptions) => request<T>('POST', path, { ...opts, body }),
    put: <T>(path: string, body?: unknown, opts?: RequestOptions) => request<T>('PUT', path, { ...opts, body }),
    patch: <T>(path: string, body?: unknown, opts?: RequestOptions) => request<T>('PATCH', path, { ...opts, body }),
    delete: <T = void>(path: string, opts?: RequestOptions) => request<T>('DELETE', path, opts),
  };
}

export type ApiClient = ReturnType<typeof createApiClient>;

/* Usage
interface Project { id: string; name: string }
const api = createApiClient({ baseUrl: '/api', onUnauthorized: () => location.assign('/login') });
const result = await api.get<Project[]>('/projects', { query: { limit: 20 } });
if (result.ok) render(result.data);
else if (result.error.kind === 'timeout') showRetry();
else showError(result.error.message);
*/
