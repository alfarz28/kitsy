import { Suspense } from 'react';
import { UrlTabs } from '@/components/url-tabs';

const TABS = [
  { value: 'general', label: 'General' },
  { value: 'members', label: 'Members' },
  { value: 'billing', label: 'Billing' },
];

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  const { tab = 'general' } = await searchParams;
  return (
    <div className="grid gap-6">
      <Suspense>
        <UrlTabs label="Settings sections" tabs={TABS} />
      </Suspense>
      {tab === 'members' ? <p>Members panel</p> : tab === 'billing' ? <p>Billing panel</p> : <p>General panel</p>}
    </div>
  );
}
