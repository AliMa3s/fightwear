import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ShopView, ShopViewFallback } from '@/components/shop/shop-view';

export const metadata: Metadata = {
  title: 'Shop',
  description: 'Bokshandschoenen, vechtkledij, bescherming en accessoires voor boksen, kickboksen, Muay Thai, BJJ en MMA.',
};

export default function ShopPage() {
  return (
    <Suspense fallback={<ShopViewFallback />}>
      <ShopView />
    </Suspense>
  );
}
