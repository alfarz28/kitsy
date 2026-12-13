import type { ReactNode } from 'react';
import { SiteHeader } from '@/components/site-header';
import './globals.css';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-dvh bg-white text-zinc-950 antialiased dark:bg-zinc-950 dark:text-zinc-50">
        <SiteHeader />
        <main id="main">{children}</main>
      </body>
    </html>
  );
}
