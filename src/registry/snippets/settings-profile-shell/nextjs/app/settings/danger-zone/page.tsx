import { requireUser } from '@/lib/auth';
import { DeleteAccountForm } from './delete-account-form';

export default async function DangerZonePage() {
  const user = await requireUser();
  return (
    <section aria-labelledby="danger-heading" className="max-w-lg rounded-lg border border-red-200 p-5 dark:border-red-900">
      <h1 id="danger-heading" className="text-xl font-semibold">Delete account</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        This permanently deletes your account and removes you from every workspace.
      </p>
      <DeleteAccountForm email={user.email} />
    </section>
  );
}
