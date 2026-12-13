import { api, useApi } from './use-api';

interface Project {
  id: string;
  name: string;
}

export function ProjectsList({ search }: { search: string }) {
  const { status, data, error, refetch } = useApi(
    (signal) => api.get<Project[]>('/projects', { query: { q: search || undefined }, signal }),
    [search],
  );

  if (status === 'loading' && !data) return <p role="status" className="text-sm text-zinc-500">Loading projects...</p>;

  if (status === 'error' && !data) {
    return (
      <div role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
        {error.kind === 'timeout' ? 'The server took too long to respond.' : error.message}
        <button type="button" onClick={refetch} className="ml-3 font-medium underline">Retry</button>
      </div>
    );
  }

  if (!data?.length) return <p className="text-sm text-zinc-500">No projects match "{search}".</p>;

  return (
    <ul aria-busy={status === 'loading'} className="divide-y divide-zinc-200 dark:divide-zinc-800">
      {data.map((p) => <li key={p.id} className="py-2 text-sm">{p.name}</li>)}
    </ul>
  );
}
