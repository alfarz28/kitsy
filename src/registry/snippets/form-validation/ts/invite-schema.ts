import { z } from 'zod';

/** One schema shared by the browser and the server, so the rules cannot drift. */
export const InviteSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address.'),
  role: z.enum(['admin', 'member', 'viewer'], { message: 'Choose a role.' }),
  seats: z.coerce.number().int('Use a whole number.').min(1, 'At least 1 seat.').max(50, 'At most 50 seats per invite.'),
  message: z.string().trim().max(280, 'Keep the message under 280 characters.').optional(),
});

export type Invite = z.infer<typeof InviteSchema>;
export type FieldErrors<T> = Partial<Record<keyof T, string>>;

/** First message per field: what forms render next to each input. */
export function toFieldErrors<T>(error: z.ZodError<T>): FieldErrors<T> {
  const out: FieldErrors<T> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] as keyof T | undefined;
    if (key !== undefined && out[key] === undefined) out[key] = issue.message;
  }
  return out;
}

export function validate<T>(schema: z.ZodType<T>, input: unknown): { ok: true; data: T } | { ok: false; errors: FieldErrors<T> } {
  const result = schema.safeParse(input);
  return result.success ? { ok: true, data: result.data } : { ok: false, errors: toFieldErrors(result.error) };
}
