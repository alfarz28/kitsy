import type { Metadata } from 'next';
import Link from 'next/link';
import { RegisterForm } from './register-form';

export const metadata: Metadata = { title: 'Create account' };

export default function SignupPage() {
  return (
    <main id="main" className="mx-auto flex min-h-dvh w-full max-w-sm flex-col justify-center px-6">
      <h1 className="text-2xl font-semibold tracking-tight">Create your account</h1>
      <p className="mb-6 mt-1 text-sm text-zinc-500">
        Already have one? <Link href="/login" className="font-medium text-zinc-900 hover:underline dark:text-zinc-100">Sign in</Link>
      </p>
      <RegisterForm />
    </main>
  );
}
