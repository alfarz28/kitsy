import type { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import type { z } from 'zod';

/**
 * Reuse the shared zod schema in Reactive Forms. Put it on the FormGroup:
 * fb.group({ email: [''], seats: ['1'] }, { validators: zodValidator(InviteSchema) })
 * Errors are written onto each child control as { zod: 'message' }.
 */
export function zodValidator(schema: z.ZodTypeAny): ValidatorFn {
  return (group: AbstractControl): ValidationErrors | null => {
    const result = schema.safeParse(group.value);
    const byField = new Map<string, string>();
    if (!result.success) {
      for (const issue of result.error.issues) {
        const key = String(issue.path[0]);
        if (!byField.has(key)) byField.set(key, issue.message);
      }
    }
    for (const [name, control] of Object.entries((group as AbstractControl & { controls: Record<string, AbstractControl> }).controls)) {
      const message = byField.get(name);
      const { zod: _previous, ...rest } = control.errors ?? {};
      const next = message ? { ...rest, zod: message } : rest;
      control.setErrors(Object.keys(next).length ? next : null, { emitEvent: false });
    }
    return byField.size ? { zod: Object.fromEntries(byField) } : null;
  };
}
