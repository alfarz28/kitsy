import { useState, type ReactNode } from 'react';
import { PanelLeft } from 'lucide-react';
import { Drawer } from '@/components/layout/Drawer';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/cn';
import type { TocItem } from '@/features/docs/types';
import { DocsSidebar } from './DocsSidebar';
import { OnThisPage } from './OnThisPage';
import { SupportCard } from './SupportCard';

interface DocsLayoutProps {
  activeDoc?: string;
  activeModule?: string;
  toc: TocItem[];
  /** Extra content in the right column, under the table of contents. */
  aside?: ReactNode;
  /** Wider center column for module pages with a resizable preview. */
  wide?: boolean;
  children: ReactNode;
}

/** Three columns: sticky sidebar (lg+), content, sticky table of contents and support card (xl+). */
export function DocsLayout({ activeDoc, activeModule, toc, aside, wide = false, children }: DocsLayoutProps) {
  const [drawer, setDrawer] = useState(false);
  return (
    <div className="mx-auto flex max-w-[1440px] gap-8 px-4 sm:px-6 xl:gap-10">
      <aside
        data-lenis-prevent
        className="scrollbar-thin sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-[240px] shrink-0 overflow-x-hidden overflow-y-auto overscroll-contain py-8 pr-2 lg:block"
      >
        <DocsSidebar activeDoc={activeDoc} activeModule={activeModule} />
      </aside>
      <Drawer open={drawer} onClose={() => setDrawer(false)} title="Docs and modules">
        <div className="p-4">
          <DocsSidebar activeDoc={activeDoc} activeModule={activeModule} onNavigate={() => setDrawer(false)} />
        </div>
      </Drawer>

      <div className="min-w-0 flex-1 py-8 sm:py-10">
        <div className={cn('mx-auto', wide ? 'max-w-5xl' : 'max-w-3xl')}>
          <Button variant="outline" size="xs" className="mb-5 lg:hidden" onClick={() => setDrawer(true)}>
            <PanelLeft size={13} aria-hidden /> Docs menu
          </Button>
          {children}
        </div>
      </div>

      <aside className="sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-[220px] shrink-0 py-10 xl:block">
        <div data-lenis-prevent className="scrollbar-thin flex max-h-full min-w-0 flex-col gap-6 overflow-x-hidden overflow-y-auto overscroll-contain pb-6">
          <OnThisPage items={toc} />
          {aside}
          <SupportCard />
        </div>
      </aside>
    </div>
  );
}
