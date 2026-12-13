'use server';

export interface ProfileState {
  ok: boolean;
  errors: Partial<Record<'name' | 'email' | 'password', string>>;
  values: { name: string; email: string };
}

export async function updateProfile(_prev: ProfileState, formData: FormData): Promise<ProfileState> {
  const name = String(formData.get('name') ?? '').trim();
  const email = String(formData.get('email') ?? '').trim();
  const password = String(formData.get('password') ?? '');
  const errors: ProfileState['errors'] = {};

  if (!name) errors.name = 'Name is required.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = 'Enter a valid email address.';
  if (password && password.length < 8) errors.password = 'Use at least 8 characters.';

  if (Object.keys(errors).length) return { ok: false, errors, values: { name, email } };

  // await db.user.update({ where: { id: session.userId }, data: { name, email } });
  return { ok: true, errors: {}, values: { name, email } };
}
