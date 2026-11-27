import type { Metadata } from 'next';
import { ProductForm } from '@/components/admin/product-form';

export const metadata: Metadata = { title: 'Nieuw product' };

export default function NewProductPage() {
  return <ProductForm product={null} />;
}
