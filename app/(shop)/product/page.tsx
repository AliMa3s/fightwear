import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ProductSkeleton, ProductView } from '@/components/shop/product-view';

export const metadata: Metadata = { title: 'Product' };

export default function ProductPage() {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductView />
    </Suspense>
  );
}
