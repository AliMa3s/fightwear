import type { Metadata } from 'next';
import { Suspense } from 'react';
import { OrderList } from '@/components/admin/order-list';

export const metadata: Metadata = { title: 'Bestellingen' };

export default function AdminOrdersPage() {
  return (
    <Suspense>
      <OrderList />
    </Suspense>
  );
}
