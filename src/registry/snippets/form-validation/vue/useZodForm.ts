import { reactive, ref } from 'vue';
import type { z } from 'zod';

/**
 * const { values, errors, submit } = useZodForm(InviteSchema, { email: '', role: 'member', seats: '1', message: '' })
 * <input v-model="values.email" :aria-invalid="!!errors.email" @blur="touch('email')" />
 */
export function useZodForm<S extends z.ZodTypeAny>(schema: S, initial: Record<string, string>) {
  const values = reactive({ ...initial });
  const errors = reactive<Record<string, string | undefined>>({});
  const submitted = ref(false);

  function run() {
    const result = schema.safeParse(values);
    for (const k of Object.keys(errors)) errors[k] = undefined;
    if (!result.success) {
      for (const issue of result.error.issues) {
        const key = String(issue.path[0]);
        errors[key] ??= issue.message;
      }
    }
    return result;
  }

  /** Validate a single field after the user leaves it, once they have interacted. */
  function touch(field: string) {
    const result = schema.safeParse(values);
    const issue = result.success ? undefined : result.error.issues.find((i) => i.path[0] === field);
    errors[field] = issue?.message;
  }

  function submit(onValid: (data: z.output<S>) => void | Promise<void>) {
    return async () => {
      submitted.value = true;
      const result = run();
      if (result.success) await onValid(result.data);
      else document.getElementById(Object.keys(errors).find((k) => errors[k]) ?? '')?.focus();
    };
  }

  return { values, errors, submitted, touch, submit };
}
