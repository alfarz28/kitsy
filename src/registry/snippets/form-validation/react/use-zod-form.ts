import { useState, type FormEvent } from 'react';
import type { z } from 'zod';
import { toFieldErrors, type FieldErrors } from './invite-schema';

/**
 * Minimal form state on top of a zod schema: validate on submit, then revalidate
 * a field as soon as it is edited so errors clear while typing.
 */
export function useZodForm<S extends z.ZodTypeAny>(schema: S, initial: Record<keyof z.input<S>, string>) {
  type Values = typeof initial;
  const [values, setValues] = useState<Values>(initial);
  const [errors, setErrors] = useState<FieldErrors<z.output<S>>>({});
  const [submitted, setSubmitted] = useState(false);

  const setField = (name: keyof Values, value: string) => {
    const next = { ...values, [name]: value };
    setValues(next);
    if (submitted) {
      const r = schema.safeParse(next);
      setErrors(r.success ? {} : toFieldErrors(r.error));
    }
  };

  const handleSubmit = (onValid: (data: z.output<S>) => void | Promise<void>) => async (e: FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    const r = schema.safeParse(values);
    if (!r.success) {
      const fieldErrors = toFieldErrors(r.error);
      setErrors(fieldErrors);
      const first = Object.keys(fieldErrors)[0];
      if (first) document.getElementsByName(first)[0]?.focus();
      return;
    }
    setErrors({});
    await onValid(r.data);
  };

  const field = (name: keyof Values & string) => ({
    name,
    id: name,
    value: values[name],
    onChange: (e: { target: { value: string } }) => setField(name, e.target.value),
    'aria-invalid': Boolean(errors[name as keyof typeof errors]) || undefined,
    'aria-describedby': errors[name as keyof typeof errors] ? `${name}-error` : undefined,
  });

  return { values, errors, field, handleSubmit, setErrors };
}
