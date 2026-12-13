import { onScopeDispose, ref, shallowRef, toValue, watch, type MaybeRefOrGetter } from 'vue';
import { createApiClient, type ApiError, type ApiResult } from './api-client';

export const api = createApiClient({
  baseUrl: import.meta.env.VITE_API_URL ?? '/api',
  onUnauthorized: () => window.location.assign('/login'),
});

/**
 * const { data, error, loading, refetch } = useApi((signal) => api.get<Project[]>('/projects', { signal, query: { q: search.value } }), search)
 */
export function useApi<T>(run: (signal: AbortSignal) => Promise<ApiResult<T>>, source?: MaybeRefOrGetter<unknown>) {
  const data = shallowRef<T>();
  const error = shallowRef<ApiError>();
  const loading = ref(false);
  let controller: AbortController | undefined;

  async function refetch() {
    controller?.abort();
    controller = new AbortController();
    const signal = controller.signal;
    loading.value = true;
    const result = await run(signal);
    if (signal.aborted) return;
    loading.value = false;
    if (result.ok) {
      data.value = result.data;
      error.value = undefined;
    } else {
      error.value = result.error;
    }
  }

  watch(() => toValue(source), refetch, { immediate: true });
  onScopeDispose(() => controller?.abort());

  return { data, error, loading, refetch };
}
