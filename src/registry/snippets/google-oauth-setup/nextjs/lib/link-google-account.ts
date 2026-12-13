import { PrismaClient } from '@prisma/client';
import type { GoogleProfile } from './google-oauth';

const prisma = new PrismaClient();

/**
 * Finds the user for a Google account, creating or linking as needed.
 * 1. Known `sub`: that user, always.
 * 2. New `sub` with a verified email matching an existing user: link to that user.
 * 3. Otherwise: create a user and the account together.
 * An unverified email never links to an existing account.
 */
export async function linkGoogleAccount(profile: GoogleProfile): Promise<{ id: string; email: string }> {
  const existing = await prisma.oAuthAccount.findUnique({
    where: { provider_providerAccountId: { provider: 'google', providerAccountId: profile.sub } },
    select: { user: { select: { id: true, email: true } } },
  });
  if (existing) return existing.user;

  if (profile.emailVerified) {
    const byEmail = await prisma.user.findUnique({ where: { email: profile.email }, select: { id: true, email: true } });
    if (byEmail) {
      await prisma.oAuthAccount.create({ data: { userId: byEmail.id, provider: 'google', providerAccountId: profile.sub } });
      return byEmail;
    }
  } else if (await prisma.user.findUnique({ where: { email: profile.email }, select: { id: true } })) {
    throw new Error('An account with this email exists. Sign in with your password, then connect Google from settings.');
  }

  return prisma.user.create({
    data: {
      email: profile.email,
      emailVerified: profile.emailVerified ? new Date() : null,
      name: profile.name,
      image: profile.picture,
      accounts: { create: { provider: 'google', providerAccountId: profile.sub } },
    },
    select: { id: true, email: true },
  });
}
