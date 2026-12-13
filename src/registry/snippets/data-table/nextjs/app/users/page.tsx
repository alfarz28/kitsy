import Link from 'next/link';
import { Suspense } from 'react';
import { SearchInput } from './search-input';

interface User {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'admin' | 'member';
  status: 'active' | 'invited' | 'suspended';
}

type Search = { q?: string; sort?: 'name' | 'email' | 'role'; dir?: 'asc' | 'desc'; page?: string };

const PAGE_SIZE = 20;

async function getUsers({ q, sort = 'name', dir = 'asc', page }: Search) {
  const params = new URLSearchParams({ q: q ?? '', sort, dir, page: page ?? '1', pageSize: String(PAGE_SIZE) });
  const res = await fetch(`${process.env.API_URL}/users?${params}`, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to load users');
  return (await res.json()) as { rows: User[]; total: number };
}

/** Search, sort and pagination run on the server from searchParams; links keep every state shareable. */
export default async function UsersPage({ searchParams }: { searchParams: Promise<Search> }) {
  const params = await searchParams;
  const { rows, total } = await getUsers(params);
  const page = Number(params.page ?? 1);
  const pageCount = Math.max(1, Math.ceil(total / PAGE_SIZE));

  const href = (patch: Partial<Search>) => {
    const entries = Object.entries({ ...params, ...patch }).filter((e): e is [string, string] => Boolean(e[1]));
    return `/users?${new URLSearchParams(entries)}`;
  };
  const sortHref = (key: NonNullable<Search['sort']>) =>
    href({ sort: key, dir: params.sort === key && params.dir !== 'desc' ? 'desc' : 'asc', page: '1' });

  return (
    <div className="rounded-lg border border-zinc-200 dark:border-zinc-800">
      <div className="border-b border-zinc-200 p-3 dark:border-zinc-800">
        <Suspense>
          <SearchInput defaultValue={params.q ?? ''} />
        </Suspense>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="bg-zinc-50 text-left text-xs text-zinc-500 dark:bg-zinc-900">
            <tr>
              {(['name', 'email', 'role'] as const).map((key) => (
                <th
                  key={key}
                  scope="col"
                  className="px-4 py-2 font-medium"
                  aria-sort={params.sort === key ? (params.dir === 'desc' ? 'descending' : 'ascending') : 'none'}
                >
                  <Link href={sortHref(key)} className="capitalize hover:text-zinc-900">
                    {key}
                  </Link>
                </th>
              ))}
              <th scope="col" className="px-4 py-2 font-medium">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((u) => (
              <tr key={u.id} className="border-t border-zinc-200 dark:border-zinc-800">
                <td className="px-4 py-3 font-medium">{u.name}</td>
                <td className="px-4 py-3 text-zinc-500">{u.email}</td>
                <td className="px-4 py-3 capitalize">{u.role}</td>
                <td className="px-4 py-3 capitalize">{u.status}</td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-12 text-center text-zinc-500">
                  {params.q ? (
                    <>
                      No users match “{params.q}”.{' '}
                      <Link href="/users" className="underline">
                        Clear search
                      </Link>
                    </>
                  ) : (
                    'No users yet.'
                  )}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      <nav aria-label="Pagination" className="flex items-center justify-between border-t border-zinc-200 px-4 py-2 text-sm text-zinc-500 dark:border-zinc-800">
        <span>
          Page {page} of {pageCount}
        </span>
        <span className="flex gap-2">
          {page > 1 && (
            <Link href={href({ page: String(page - 1) })} className="rounded-md border px-3 py-1">
              Previous
            </Link>
          )}
          {page < pageCount && (
            <Link href={href({ page: String(page + 1) })} className="rounded-md border px-3 py-1">
              Next
            </Link>
          )}
        </span>
      </nav>
    </div>
  );
}
