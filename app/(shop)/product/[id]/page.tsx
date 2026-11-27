import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductView } from '@/components/shop/product-view';
import { seedCatalog, seedProduct } from '@/data/seed';

/** Pre-render a page for every seed product (static export needs the full list). */
export const dynamicParams = false;

export function generateStaticParams() {
  return seedCatalog().map((product) => ({ id: product.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const product = seedProduct(id);
  if (!product) return { title: 'Product' };
  return {
    title: product.name,
    description: product.description.split('\n')[0].slice(0, 160),
  };
}

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const product = seedProduct(id);
  if (!product) notFound();
  return <ProductView id={id} initialProduct={product} />;
}
