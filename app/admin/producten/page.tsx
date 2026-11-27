import type { Metadata } from 'next';
import { ProductList } from '@/components/admin/product-list';

export const metadata: Metadata = { title: 'Producten' };

export default function AdminProductsPage() {
  return <ProductList />;
}
