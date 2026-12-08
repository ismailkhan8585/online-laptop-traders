import { Suspense } from "react";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { MobileBottomNav, MobileBottomNavView } from "@/components/layout/MobileBottomNav";
import { MobileHeader } from "@/components/layout/MobileHeader";
import { MobileMenuDrawer, MobileMenuRouteWatcher } from "@/components/layout/MobileMenu";
import { TopBar } from "@/components/layout/TopBar";
import { WhatsAppButton } from "@/components/layout/WhatsAppButton";

export default function StoreLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <a
        href="#main"
        className="sr-only z-50 rounded bg-white px-4 py-2 text-brand-navy focus:not-sr-only focus:fixed focus:top-2 focus:left-2"
      >
        Skip to content
      </a>
      {/* Phones (below md): MobileHeader + bottom bar + drawer. Desktop: TopBar + Header. */}
      <MobileHeader />
      <TopBar />
      <Header />
      <main id="main" className="flex-1">
        {children}
      </main>
      <Footer />
      <Suspense fallback={<MobileBottomNavView pathname={null} />}>
        <MobileBottomNav />
      </Suspense>
      <MobileMenuDrawer />
      <Suspense fallback={null}>
        <MobileMenuRouteWatcher />
      </Suspense>
      <WhatsAppButton />
    </>
  );
}
