import { useSearchParams } from 'react-router-dom';
import { Layers, MousePointerClick } from 'lucide-react';
import { ShadowPlayground } from '@/features/token-studio/ShadowPlayground';
import { ButtonPlayground } from '@/features/token-studio/ButtonPlayground';
import { Segmented } from '@/components/ui/Segmented';
import { usePageTitle } from '@/lib/usePageTitle';

type Tab = 'shadows' | 'buttons';

export function TokenStudioPage() {
  const [params, setParams] = useSearchParams();
  const tab: Tab = params.get('tab') === 'buttons' ? 'buttons' : 'shadows';
  usePageTitle(tab === 'shadows' ? 'Shadow & Elevation Studio' : 'Button Style Playground');

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 sm:py-10">
      <header className="mb-8 flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-semibold tracking-[-0.025em] sm:text-4xl">Token Studio</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            {tab === 'shadows'
              ? 'Stack up to four shadow layers, judge them on light and dark canvases, and export the token for your stack.'
              : 'Tune a button variant, size, radius, elevation, icon and state. The preview uses the same values as the exported code.'}
          </p>
        </div>
        <Segmented
          ariaLabel="Studio"
          value={tab}
          onChange={(t) => setParams({ tab: t }, { replace: true })}
          options={[
            { value: 'shadows', label: <><Layers size={13} aria-hidden /> Shadows</> },
            { value: 'buttons', label: <><MousePointerClick size={13} aria-hidden /> Buttons</> },
          ]}
        />
      </header>
      {tab === 'shadows' ? <ShadowPlayground /> : <ButtonPlayground />}
    </div>
  );
}
