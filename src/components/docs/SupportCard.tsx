import { BuyMeACoffeeButton } from '@/components/site/BuyMeACoffeeButton';

export function SupportCard() {
  return (
    <aside aria-labelledby="support-title" className="rounded-xl border border-border bg-surface-subtle p-4">
      <p id="support-title" className="text-[13px] font-semibold text-foreground">Support Kitsy</p>
      <p className="mt-1.5 text-[12.5px] leading-5 text-muted-foreground">Open-source scaffolding modules for every modern stack. Fuel new templates & updates.</p>
      <BuyMeACoffeeButton className="mt-3 w-full" />
    </aside>
  );
}
