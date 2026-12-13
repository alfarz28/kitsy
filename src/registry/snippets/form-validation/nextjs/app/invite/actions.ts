'use server';

import { revalidatePath } from 'next/cache';
import { InviteSchema, toFieldErrors, type FieldErrors, type Invite } from '@/lib/invite-schema';
import { requirePermission } from '@/lib/rbac-server';
import { db } from '@/lib/db';

export type InviteState = {
  ok?: boolean;
  errors?: FieldErrors<Invite>;
  /** Raw values echoed back so the form keeps what the user typed. */
  values?: Record<string, string>;
};

export async function inviteMember(_prev: InviteState, formData: FormData): Promise<InviteState> {
  await requirePermission('create', 'users');

  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = InviteSchema.safeParse(raw);
  if (!parsed.success) return { errors: toFieldErrors(parsed.error), values: raw };

  // Business rules the schema cannot know about.
  const existing = await db.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) return { errors: { email: 'This person is already a member.' }, values: raw };

  await db.invite.create({ data: parsed.data });
  revalidatePath('/settings/members');
  return { ok: true };
}
