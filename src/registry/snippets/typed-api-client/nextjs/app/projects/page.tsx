import { notFound, redirect } from 'next/navigation';
import { serverApi } from '@/lib/api';

interface Project {
  id: string;
  name: string;
}

export default async function ProjectsPage() {
  const api = await serverApi();
  const result = await api.get<Project[]>('/projects');

  if (!result.ok) {
    if (result.error.status === 401) redirect('/login?callbackUrl=/projects');
    if (result.error.status === 404) notFound();
    // Anything else bubbles to app/error.tsx with a digest for the logs.
    throw result.error;
  }

  return (
    <main id="main" className="p-6">
      <h1 className="text-xl font-semibold">Projects</h1>
      <ul className="mt-4 space-y-1 text-sm">
        {result.data.map((p) => <li key={p.id}>{p.name}</li>)}
      </ul>
    </main>
  );
}
