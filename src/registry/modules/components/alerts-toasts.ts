import type { ModuleDefinition } from '../../types';
import { snippet } from '../../snippet-loader';

const slug = 'alerts-toasts';

const alertsToasts: ModuleDefinition = {
  slug,
  title: 'Alerts & Toast Notifications',
  summary: 'Inline status callouts plus a stackable toast queue with auto-dismiss that pauses on hover.',
  description:
    'Inline alerts for info, success, warning and error, announced with the right live-region role, and a toast queue capped at four items. Toasts auto-dismiss after five seconds except errors, which wait for the user. Hover or focus pauses the timer so nobody loses a message mid-read.',
  category: 'components',
  tags: ['toast', 'alert', 'notification', 'snackbar', 'callout', 'aria-live'],
  featured: true,
  supportsViewportSwitch: true,
  controls: [
    {
      type: 'segmented',
      key: 'mode',
      label: 'Mode',
      defaultValue: 'toast-trigger',
      options: [
        { label: 'Inline alerts', value: 'inline-alerts' },
        { label: 'Toasts', value: 'toast-trigger' },
      ],
    },
    {
      type: 'segmented',
      key: 'severity',
      label: 'Severity',
      defaultValue: 'success',
      options: [
        { label: 'Info', value: 'info' },
        { label: 'Success', value: 'success' },
        { label: 'Warning', value: 'warning' },
        { label: 'Error', value: 'error' },
      ],
    },
  ],
  snippets: [
    snippet(slug, 'react', { dependencies: ['lucide-react'], notes: 'Wrap the app in <ToastProvider>, then call useToast().toast({...}).', order: ['toaster.tsx', 'alert.tsx'] }),
    snippet(slug, 'nextjs', { dependencies: ['lucide-react'], notes: 'Server Actions return results; the client component turns them into toasts.', order: ['app/invite/invite-form.tsx', 'app/invite/actions.ts', 'components/toaster.tsx', 'components/alert.tsx'] }),
    snippet(slug, 'vue', { notes: 'Module-level queue: call useToast() anywhere, mount <ToastViewport /> once.', order: ['composables/useToast.ts', 'components/ToastViewport.vue', 'components/InlineAlert.vue'] }),
    snippet(slug, 'angular', { notes: 'Inject ToastService anywhere; place <app-toast-viewport /> in the root template.' }),
    snippet(slug, 'html-css', { notes: 'Alert classes plus toast styles used by the Plain JS queue.', order: ['alerts.html', 'alerts.css'] }),
    snippet(slug, 'js', { notes: 'ES module export: import { toast } from "./toast.js".' }),
    snippet(slug, 'ts', { notes: 'Renderer-agnostic store with subscribe/getSnapshot for useSyncExternalStore.' }),
  ],
  relatedSlugs: ['modals-dialogs', 'typed-api-client'],
};

export default alertsToasts;
