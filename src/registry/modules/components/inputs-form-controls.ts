import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'inputs-form-controls';

const inputsFormControls: ModuleDefinition = {
  slug,
  title: 'Inputs & Form Controls',
  summary: 'Text, password reveal, textarea, select, checkbox and switch with hint and error wiring.',
  description:
    'Accessible form primitives that connect label, hint and error text through aria-describedby and aria-invalid. Includes a password input with a reveal toggle, a native select with a custom chevron, a role="switch" toggle, and validation states that never rely on color alone.',
  category: 'components',
  tags: ['input', 'password', 'select', 'switch', 'checkbox', 'validation', 'forms'],
  featured: true,
  supportsViewportSwitch: true,
  controls: [
    {
      type: 'segmented',
      key: 'control',
      label: 'Control',
      defaultValue: 'password',
      options: [
        { label: 'Input', value: 'input' },
        { label: 'Password', value: 'password' },
        { label: 'Select', value: 'select' },
        { label: 'Switch', value: 'switch' },
      ],
    },
    {
      type: 'segmented',
      key: 'state',
      label: 'State',
      defaultValue: 'default',
      options: [
        { label: 'Default', value: 'default' },
        { label: 'Error', value: 'error' },
        { label: 'Disabled', value: 'disabled' },
      ],
    },
  ],
  snippets: [
    snippet(slug, 'react', { dependencies: ['lucide-react'], notes: 'One file of primitives: src/components/ui/form-controls.tsx.' }),
    snippet(slug, 'nextjs', {
      dependencies: ['lucide-react'],
      notes: 'Server Action validates; useActionState returns field errors without a client validation library.',
      order: ['app/profile/profile-form.tsx', 'app/profile/actions.ts', 'components/ui/form-controls.tsx'],
    }),
    snippet(slug, 'vue', { notes: 'defineModel() gives each field v-model support (Vue 3.4+); useId() needs Vue 3.5+.' }),
    snippet(slug, 'angular', { notes: 'model() inputs enable [(value)] and [(checked)] two-way binding.' }),
    snippet(slug, 'html-css', { notes: 'Pure markup and CSS; pair with the Plain JS tab for behavior.', order: ['form-controls.html', 'form-controls.css'] }),
    snippet(slug, 'js', { notes: 'ES module. Load with <script type="module" src="form-controls.js">.' }),
  ],
  relatedSlugs: ['form-validation', 'login-page'],
};

export default inputsFormControls;
