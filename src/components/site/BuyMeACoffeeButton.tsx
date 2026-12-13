import { Coffee } from 'lucide-react';
import { SITE_CONFIG } from '@/config/site';
import { cn } from '@/lib/cn';

/** High-contrast pill to the Buy Me a Coffee page. `compact` hides the text below xl. */
export function BuyMeACoffeeButton({ compact = false, className }: { compact?: boolean; className?: string }) {
  return (
    <a
      href={SITE_CONFIG.buyMeACoffeeUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Buy me a coffee (opens in a new tab)"
      className={cn(
        'focus-ring inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-full bg-foreground text-[13px] font-medium text-background transition-opacity hover:opacity-90 active:opacity-80',
        compact ? 'w-8 xl:w-auto xl:px-3.5' : 'px-3.5',
        className,
      )}
    >
      <Coffee size={15} strokeWidth={2} aria-hidden />
      <span className={cn(compact && 'hidden xl:inline')}>Buy me a coffee</span>
    </a>
  );
}
