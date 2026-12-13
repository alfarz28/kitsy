import type { ReactNode } from 'react';

interface AuthSplitLayoutProps {
  /** Form column content: heading, form, footer links. */
  children: ReactNode;
  /** Right-hand panel; hidden below lg so the form is never pushed off-screen. */
  aside?: ReactNode;
  brand?: ReactNode;
}

export function AuthSplitLayout({ children, aside, brand = 'Acme' }: AuthSplitLayoutProps) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      <div className="flex flex-col px-6 py-8 sm:px-10">
        <a href="/" className="text-sm font-semibold tracking-tight">{brand}</a>
        <main id="main" className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10">
          {children}
        </main>
        <p className="text-xs text-zinc-500">
          <a href="/terms" className="underline-offset-4 hover:underline">Terms</a>
          {' · '}
          <a href="/privacy" className="underline-offset-4 hover:underline">Privacy</a>
        </p>
      </div>
      {aside && (
        <aside className="hidden border-l border-zinc-200 bg-zinc-50 p-10 lg:flex lg:flex-col lg:justify-end dark:border-zinc-800 dark:bg-zinc-900">
          {aside}
        </aside>
      )}
    </div>
  );
}

/** Example panel: product facts you can verify, not marketing numbers. */
export function ProductPanel() {
  return (
    <div className="max-w-md space-y-4">
      <h2 className="text-2xl font-semibold tracking-tight">Permissions your whole team can read.</h2>
      <ul className="space-y-2 text-sm text-zinc-600 dark:text-zinc-400">
        <li>Roles inherit from each other, so a change lands everywhere once.</li>
        <li>Every check returns the reason it passed or failed.</li>
        <li>Export the policy as code for the stack you already run.</li>
      </ul>
    </div>
  );
}

/** Example usage */
export function LoginRoute() {
  return (
    <AuthSplitLayout aside={<ProductPanel />}>
      <h1 className="text-2xl font-semibold tracking-tight">Sign in</h1>
      <p className="mt-1 text-sm text-zinc-500">Use your work email to continue.</p>
      {/* <LoginForm /> from the Login Page module */}
    </AuthSplitLayout>
  );
}
