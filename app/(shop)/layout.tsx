import type { ReactNode } from 'react';
import { CartDrawer } from '@/components/shop/cart-drawer';
import { DemoBanner } from '@/components/shop/demo-banner';
import { SiteFooter } from '@/components/shop/site-footer';
import { SiteHeader } from '@/components/shop/site-header';
import { t } from '@/lib/i18n';

export default function ShopLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <a
        href="#inhoud"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-accent focus:px-4 focus:py-3 focus:font-semibold focus:text-accent-fg"
      >
        {t.common.skipToContent}
      </a>
      <DemoBanner />
      <SiteHeader />
      {/* overflow-x-clip: elements sliding in from the side never cause sideways scrolling. */}
      <main id="inhoud" className="min-h-[60vh] overflow-x-clip">
        {children}
      </main>
      <SiteFooter />
      <CartDrawer />
    </>
  );
}
