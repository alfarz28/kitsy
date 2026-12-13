'use server';

import { redirect } from 'next/navigation';
import { z } from 'zod';
import { createUser, emailExists } from '@/lib/users';
import { passwordStrength } from '@/lib/password-strength';

const SignupSchema = z.object({
  name: z.string().trim().min(1, 'Enter your name.').max(100),
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  company: z.string().trim().max(120).optional().transform((v) => v || undefined),
  password: z
    .string()
    .min(8, 'Use at least 8 characters.')
    .refine((p) => passwordStrength(p).score >= 2, 'Choose a stronger password.'),
});

type Field = keyof z.infer<typeof SignupSchema>;
export type SignupState = { error?: string; fieldErrors?: Partial<Record<Field, string>>; values?: Partial<Record<Field, string>> };

export async function signup(_prev: SignupState, formData: FormData): Promise<SignupState> {
  const raw = Object.fromEntries(formData) as Record<string, string>;
  const parsed = SignupSchema.safeParse(raw);
  // Echo back non-secret values so the form keeps them after a failed submit.
  const values = { name: raw.name, email: raw.email, company: raw.company };

  if (!parsed.success) {
    const flat = parsed.error.flatten().fieldErrors;
    return {
      values,
      fieldErrors: Object.fromEntries(Object.entries(flat).map(([k, v]) => [k, v?.[0]])) as SignupState['fieldErrors'],
    };
  }

  if (await emailExists(parsed.data.email)) {
    return { values, fieldErrors: { email: 'An account with this email already exists.' } };
  }

  await createUser(parsed.data);
  redirect('/verify-email');
}
