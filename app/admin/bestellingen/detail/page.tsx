import type { Metadata } from 'next';
import { Suspense } from 'react';
import { OrderDetail } from '@/components/admin/order-detail';

export const metadata: Metadata = { title: 'Bestelling' };

export default function AdminOrderDetailPage() {
  return (
    <Suspense>
      <OrderDetail />
    </Suspense>
  );
}
