'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { requireUser } from '@/lib/auth';
import { db } from '@/lib/db';

export type ProfileState = { ok?: boolean; error?: string };

const ProfileSchema = z.object({
  name: z.string().trim().min(1, 'Enter a display name.').max(80),
});

export async function updateProfile(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const user = await requireUser();
  const parsed = ProfileSchema.safeParse({ name: formData.get('name') });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message };

  await db.user.update({ where: { id: user.id }, data: { name: parsed.data.name } });
  revalidatePath('/settings/profile');
  return { ok: true };
}

export async function deleteAccount(formData: FormData) {
  const user = await requireUser();
  // Re-check the confirmation on the server; never trust the disabled button alone.
  if (String(formData.get('confirm')).trim().toLowerCase() !== user.email.toLowerCase()) {
    throw new Error('Confirmation did not match.');
  }
  const owned = await db.workspace.count({ where: { ownerId: user.id } });
  if (owned > 0) throw new Error('Transfer or delete the workspaces you own first.');

  await db.user.delete({ where: { id: user.id } });
  redirect('/goodbye');
}
