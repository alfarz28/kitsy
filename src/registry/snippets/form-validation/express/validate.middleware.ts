import type { NextFunction, Request, RequestHandler, Response } from 'express';
import type { z } from 'zod';

type Part = 'body' | 'query' | 'params';

/**
 * router.post('/invites', validate('body', InviteSchema), (req, res) => {
 *   const invite = res.locals.body as z.infer<typeof InviteSchema>;
 * });
 * Validated, coerced data goes to res.locals[part]; the raw req[part] is untouched.
 */
export function validate<S extends z.ZodTypeAny>(part: Part, schema: S): RequestHandler {
  return (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req[part]);
    if (result.success) {
      res.locals[part] = result.data;
      return next();
    }
    const errors: Record<string, string> = {};
    for (const issue of result.error.issues) {
      const key = issue.path.join('.') || '_';
      errors[key] ??= issue.message;
    }
    res.status(422).type('application/problem+json').json({
      type: 'about:blank',
      title: 'Unprocessable Content',
      status: 422,
      detail: 'One or more fields are invalid.',
      errors,
    });
  };
}
