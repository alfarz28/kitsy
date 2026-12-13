/**
 * Plain JS fetch wrapper with timeouts and typed-ish errors (JSDoc).
 * Returns { ok, data } or { ok: false, error } instead of throwing.
 */
export class ApiError extends Error {
  /** @param {'http'|'network'|'timeout'|'aborted'|'parse'} kind */
  constructor(kind, message, status, body) {
    super(message);
    this.name = 'ApiError';
    this.kind = kind;
    this.status = status;
    this.body = body;
  }
}

/**
 * @param {{ baseUrl: string, timeoutMs?: number, getHeaders?: () => HeadersInit, onUnauthorized?: (e: ApiError) => void }} options
 */
export function createApiClient({ baseUrl, timeoutMs = 10000, getHeaders, onUnauthorized }) {
  async function request(method, path, { query, body, signal, timeoutMs: perCall } = {}) {
    const url = new URL(path.replace(/^\//, ''), baseUrl.endsWith('/') ? baseUrl : baseUrl + '/');
    for (const [k, v] of Object.entries(query ?? {})) if (v !== undefined) url.searchParams.set(k, String(v));

    const timeout = AbortSignal.timeout(perCall ?? timeoutMs);
    const combined = signal ? AbortSignal.any([signal, timeout]) : timeout;
    const headers = new Headers(getHeaders?.());
    headers.set('Accept', 'application/json');
    if (body !== undefined) headers.set('Content-Type', 'application/json');

    let res;
    try {
      res = await fetch(url, { method, headers, signal: combined, body: body === undefined ? undefined : JSON.stringify(body) });
    } catch (e) {
      if (timeout.aborted) return { ok: false, error: new ApiError('timeout', 'Request timed out') };
      if (signal?.aborted) return { ok: false, error: new ApiError('aborted', 'Request was cancelled') };
      return { ok: false, error: new ApiError('network', e?.message ?? 'Network error') };
    }

    const text = await res.text();
    let data;
    try {
      data = text ? JSON.parse(text) : undefined;
    } catch {
      if (res.ok) return { ok: false, error: new ApiError('parse', 'Response was not valid JSON', res.status) };
    }

    if (!res.ok) {
      const error = new ApiError('http', data?.detail ?? data?.message ?? `${res.status} ${res.statusText}`, res.status, data);
      if (res.status === 401) onUnauthorized?.(error);
      return { ok: false, error };
    }
    return { ok: true, data, status: res.status };
  }

  return {
    get: (path, opts) => request('GET', path, opts),
    post: (path, body, opts) => request('POST', path, { ...opts, body }),
    patch: (path, body, opts) => request('PATCH', path, { ...opts, body }),
    delete: (path, opts) => request('DELETE', path, opts),
  };
}
