'use client';

import { useTransition } from 'react';
import { useToast } from '@/components/toaster';
import { inviteMember } from './actions';

/** The Server Action returns a result; the client turns it into a toast. Wrap the app in <ToastProvider> in app/layout.tsx. */
export function InviteForm() {
  const { toast } = useToast();
  const [pending, startTransition] = useTransition();

  return (
    <form
      action={(formData) =>
        startTransition(async () => {
          const result = await inviteMember(formData);
          if (result.ok) toast({ tone: 'success', title: 'Invitation sent', description: `${result.email} will get an email shortly.` });
          else toast({ tone: 'error', title: 'Invitation not sent', description: result.error });
        })
      }
      className="flex gap-2"
    >
      <label className="sr-only" htmlFor="invite-email">Email</label>
      <input id="invite-email" name="email" type="email" placeholder="dev@example.com" className="h-9 flex-1 rounded-md border border-zinc-200 px-3 text-sm dark:border-zinc-800 dark:bg-zinc-950" />
      <button type="submit" disabled={pending} className="h-9 rounded-md bg-zinc-900 px-4 text-sm font-medium text-white disabled:opacity-50 dark:bg-zinc-50 dark:text-zinc-900">
        {pending ? 'Sending...' : 'Send invite'}
      </button>
    </form>
  );
}
