import { Injectable, UnprocessableEntityException, type PipeTransform } from '@nestjs/common';
import type { z } from 'zod';

/**
 * @Post() create(@Body(new ZodValidationPipe(InviteSchema)) invite: Invite) { ... }
 * Uses the same schema as the frontend instead of duplicating rules in class-validator DTOs.
 */
@Injectable()
export class ZodValidationPipe<S extends z.ZodTypeAny> implements PipeTransform<unknown, z.output<S>> {
  constructor(private readonly schema: S) {}

  transform(value: unknown): z.output<S> {
    const result = this.schema.safeParse(value);
    if (result.success) return result.data;

    const errors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join('.') || '_';
      errors[key] ??= issue.message;
    }
    throw new UnprocessableEntityException({ message: 'One or more fields are invalid.', errors });
  }
}
