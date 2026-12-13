'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { signIn } from '@/lib/auth';

const LoginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.'),
  password: z.string().min(1, 'Enter your password.'),
  callbackUrl: z.string().startsWith('/').default('/dashboard'),
});

export type LoginState = { error?: string; fieldErrors?: Partial<Record<'email' | 'password', string>> };

export async function login(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = LoginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) {
    const flat = parsed.error.flatten().fieldErrors;
    return { fieldErrors: { email: flat.email?.[0], password: flat.password?.[0] } };
  }

  const ok = await signIn(parsed.data.email, parsed.data.password);
  // Same message for unknown email and wrong password, so accounts cannot be enumerated.
  if (!ok) return { error: 'Email or password is incorrect.' };

  redirect(parsed.data.callbackUrl);
}
