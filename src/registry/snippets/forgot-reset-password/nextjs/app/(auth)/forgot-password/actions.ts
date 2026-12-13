'use server';

import { createHash, randomBytes } from 'node:crypto';
import { z } from 'zod';
import { db } from '@/lib/db';
import { sendEmail } from '@/lib/email';

export type RequestState = { sentTo?: string; error?: string };

const TOKEN_TTL_MS = 30 * 60 * 1000;

export async function requestReset(_prev: RequestState, formData: FormData): Promise<RequestState> {
  const parsed = z.string().trim().toLowerCase().email().safeParse(formData.get('email'));
  if (!parsed.success) return { error: 'Enter a valid email address.' };
  const email = parsed.data;

  const user = await db.user.findUnique({ where: { email } });
  if (user) {
    const token = randomBytes(32).toString('base64url');
    // Store only a hash: a database leak must not yield usable reset links.
    await db.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: createHash('sha256').update(token).digest('hex'),
        expiresAt: new Date(Date.now() + TOKEN_TTL_MS),
      },
    });
    const url = `${process.env.APP_URL}/reset-password?token=${token}`;
    await sendEmail({ to: email, subject: 'Reset your password', text: `Reset your password: ${url}\nThis link expires in 30 minutes.` });
  }

  // Identical response either way, so the form cannot be used to discover accounts.
  return { sentTo: email };
}

export async function resetPassword(token: string, password: string): Promise<{ ok: boolean; error?: string }> {
  if (password.length < 8) return { ok: false, error: 'Use at least 8 characters.' };
  const tokenHash = createHash('sha256').update(token).digest('hex');
  const record = await db.passwordResetToken.findUnique({ where: { tokenHash } });
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    return { ok: false, error: 'This link has expired. Request a new one.' };
  }
  const { hash } = await import('@node-rs/argon2');
  await db.$transaction([
    db.user.update({ where: { id: record.userId }, data: { passwordHash: await hash(password) } }),
    db.passwordResetToken.update({ where: { tokenHash }, data: { usedAt: new Date() } }),
    db.session.deleteMany({ where: { userId: record.userId } }),
  ]);
  return { ok: true };
}
