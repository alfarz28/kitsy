'use server';

export type InviteResult = { ok: true; email: string } | { ok: false; error: string };

export async function inviteMember(formData: FormData): Promise<InviteResult> {
  const email = String(formData.get('email') ?? '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { ok: false, error: 'Enter a valid email address.' };
  // await db.invite.create({ data: { email, workspaceId } });
  return { ok: true, email };
}
