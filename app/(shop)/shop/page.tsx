import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ShopView, ShopViewSkeleton } from '@/components/shop/shop-view';

export const metadata: Metadata = {
  title: 'Shop',
  description: 'Bokshandschoenen, clubkledij, bescherming en accessoires voor kickboksen, boksen en Muay Thai.',
};

export default function ShopPage() {
  return (
    <Suspense fallback={<ShopViewSkeleton />}>
      <ShopView />
    </Suspense>
  );
}
