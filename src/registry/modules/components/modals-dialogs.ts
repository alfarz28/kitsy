import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'modals-dialogs';

const modalsDialogs: ModuleDefinition = {
  slug,
  title: 'Modals & Confirmation Dialogs',
  summary: 'Native <dialog> modals with backdrop blur, Escape to close and type-to-confirm.',
  description:
    'Modal dialogs built on the native <dialog> element so focus trapping, Escape handling and the inert background come from the browser. Includes a standard dialog, a destructive confirmation that requires typing the resource name, and a form modal. Focus returns to the trigger on close.',
  category: 'components',
  tags: ['modal', 'dialog', 'confirm', 'destructive', 'focus trap'],
  supportsViewportSwitch: true,
  controls: [
    {
      type: 'segmented',
      key: 'preset',
      label: 'Dialog preset',
      defaultValue: 'destructive-confirm',
      options: [
        { label: 'Standard', value: 'standard' },
        { label: 'Destructive', value: 'destructive-confirm' },
        { label: 'Form', value: 'form-modal' },
      ],
    },
    { type: 'boolean', key: 'open', label: 'Open', defaultValue: true },
  ],
  snippets: [
    snippet(slug, 'react', { notes: 'Zero dependencies: native <dialog> + showModal() from a React effect.' }),
    snippet(slug, 'nextjs', { notes: 'Dialog runs on the client; the delete itself is a Server Action wrapped in useTransition.', order: ['app/projects/[id]/delete-project-button.tsx', 'app/projects/[id]/actions.ts', 'components/dialog.tsx'] }),
    snippet(slug, 'vue', { notes: 'v-model:open keeps parent state and the native dialog in sync.', order: ['BaseDialog.vue', 'ConfirmDelete.vue'] }),
    snippet(slug, 'angular', { notes: 'viewChild + effect() mirror the open model onto showModal()/close().' }),
    snippet(slug, 'html-css', { notes: 'method="dialog" closes without JS; add the Plain JS tab for triggers.', order: ['dialog.html', 'dialog.css'] }),
    snippet(slug, 'js', { notes: 'await confirmDialog(el) resolves true when the confirm button closed it.' }),
  ],
  relatedSlugs: ['alerts-toasts', 'settings-profile-shell'],
};

export default modalsDialogs;
