import { useState } from "react";
import { Outlet } from "react-router-dom";
import { SmoothScrollProvider } from "./SmoothScrollProvider";
import { TopNavbar } from "./TopNavbar";
import { MobileNav } from "./MobileNav";
import { Footer } from "./Footer";
import { CommandPalette } from "./CommandPalette";

export function AppShell() {
  const [mobileOpen, setMobileOpen] = useState(false);
  return (
    <SmoothScrollProvider>
      <div className="flex min-h-dvh flex-col">
        <a
          href="#main"
          className="focus-ring sr-only z-50 rounded-md bg-background px-3 py-2 text-sm focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
        >
          Skip to content
        </a>
        <TopNavbar onOpenMobileNav={() => setMobileOpen(true)} />
        <MobileNav open={mobileOpen} onClose={() => setMobileOpen(false)} />
        <main id="main" className="flex-1">
          <Outlet />
        </main>
        <Footer />
        <CommandPalette />
      </div>
    </SmoothScrollProvider>
  );
}
