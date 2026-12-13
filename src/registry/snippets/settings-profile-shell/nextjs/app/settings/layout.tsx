import type { ReactNode } from 'react';
import { SettingsNav } from './settings-nav';

export default function SettingsLayout({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto grid max-w-5xl gap-8 px-4 py-10 md:grid-cols-[12rem_1fr]">
      <SettingsNav />
      <main id="main">{children}</main>
    </div>
  );
}
