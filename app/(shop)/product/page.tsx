import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ProductQueryView, ProductSkeleton } from '@/components/shop/product-view';

export const metadata: Metadata = { title: 'Product' };

/** Fallback page for products created in the admin: /product/?id=… */
export default function ProductQueryPage() {
  return (
    <Suspense fallback={<ProductSkeleton />}>
      <ProductQueryView />
    </Suspense>
  );
}
