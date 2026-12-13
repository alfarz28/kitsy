import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'form-validation';

const formValidation: ModuleDefinition = {
  slug,
  title: 'Form Validation',
  summary: 'One zod schema validating the same form in the browser and on the server, with accessible field errors.',
  description:
    'Rules are written once and used on both sides: the client shows errors on submit and clears them as people type, the server re-validates and adds business rules the client cannot know (like a duplicate email), and every stack returns errors keyed by field. Inputs link to their messages with aria-invalid and aria-describedby, and focus moves to the first invalid field.',
  category: 'utilities',
  tags: ['validation', 'zod', 'forms', 'server actions', 'pipes', 'accessibility'],
  supportsViewportSwitch: false,
  controls: [
    {
      type: 'segmented',
      key: 'mode',
      label: 'Validate',
      defaultValue: 'submit',
      options: [
        { label: 'On submit', value: 'submit' },
        { label: 'On blur', value: 'blur' },
        { label: 'While typing', value: 'change' },
      ],
    },
  ],
  snippets: [
    snippet(slug, 'ts', { dependencies: ['zod'], notes: 'The shared schema; every other tab imports it.' }),
    snippet(slug, 'js', { notes: 'Zero-dependency rules and a bindForm helper for plain HTML forms.' }),
    snippet(slug, 'react', { dependencies: ['zod'], notes: 'A 60-line hook; swap for react-hook-form + zodResolver if you already use it.', order: ['invite-form.tsx', 'use-zod-form.ts'] }),
    snippet(slug, 'nextjs', { dependencies: ['zod'], notes: 'Server action re-validates and echoes raw values back on failure.', order: ['app/invite/invite-form.tsx', 'app/invite/actions.ts'] }),
    snippet(slug, 'vue', { dependencies: ['zod'], notes: 'Composable with touch() for blur validation.', order: ['InviteForm.vue', 'useZodForm.ts'] }),
    snippet(slug, 'angular', { dependencies: ['zod'], notes: 'Group-level validator that writes zod messages onto each control.', order: ['invite-form.component.ts', 'zod.validator.ts'] }),
    snippet(slug, 'express', { dependencies: ['express', 'zod'], notes: 'Returns 422 problem+json with errors keyed by field path.' }),
    snippet(slug, 'nestjs', { dependencies: ['zod'], notes: 'A pipe instead of class-validator DTOs, so the schema stays shared.', order: ['zod-validation.pipe.ts', 'invites.controller.ts'] }),
  ],
  relatedSlugs: ['inputs-form-controls', 'register-page', 'typed-api-client'],
};

export default formValidation;
