import type { Metadata } from 'next';
import { Suspense } from 'react';
import { PaymentView } from '@/components/payment/payment-view';

export const metadata: Metadata = { title: 'Betalen (demo)' };

export default function PaymentPage() {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-[#efefec]" />}>
      <PaymentView />
    </Suspense>
  );
}
