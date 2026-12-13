import { revalidatePath } from 'next/cache';
import { Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SubmitButton } from '@/components/ui/submit-button';

async function saveWorkspace(formData: FormData) {
  'use server';
  const name = String(formData.get('name') ?? '').trim();
  if (!name) return;
  // Persist with your data layer, e.g. await db.workspace.update({ where: { id }, data: { name } });
  revalidatePath('/settings');
}

export default function SettingsPage() {
  return (
    <form action={saveWorkspace} className="flex max-w-md flex-col gap-4">
      <label className="grid gap-1.5 text-sm font-medium">
        Workspace name
        <input name="name" required className="h-9 rounded-md border border-zinc-200 px-3 dark:border-zinc-800 dark:bg-zinc-950" />
      </label>
      <div className="flex gap-2">
        <SubmitButton>Save changes</SubmitButton>
        <Button variant="ghost" leadingIcon={<Trash2 className="h-4 w-4" aria-hidden />}>
          Discard
        </Button>
      </div>
    </form>
  );
}
