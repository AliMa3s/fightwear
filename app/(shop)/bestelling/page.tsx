import type { Metadata } from 'next';
import { Suspense } from 'react';
import { OrderConfirmationView } from '@/components/shop/order-result';

export const metadata: Metadata = { title: 'Bestelling bevestigd' };

export default function OrderConfirmationPage() {
  return (
    <Suspense>
      <OrderConfirmationView />
    </Suspense>
  );
}
