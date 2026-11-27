import type { Metadata } from 'next';
import { Suspense } from 'react';
import { EditProductView } from '@/components/admin/product-form';

export const metadata: Metadata = { title: 'Product bewerken' };

export default function EditProductPage() {
  return (
    <Suspense>
      <EditProductView />
    </Suspense>
  );
}
