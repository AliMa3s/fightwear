import type { Metadata } from 'next';
import { Suspense } from 'react';
import { OrderFailedView } from '@/components/shop/order-result';

export const metadata: Metadata = { title: 'Betaling niet gelukt' };

export default function OrderFailedPage() {
  return (
    <Suspense>
      <OrderFailedView />
    </Suspense>
  );
}
