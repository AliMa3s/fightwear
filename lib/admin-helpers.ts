import { LOW_STOCK_THRESHOLD } from './catalog';
import type { Order, OrderStatus, Product, ProductVariant } from './types';

/** The obvious next step for an order (one-click button in the admin). */
export function nextStatus(order: Order): OrderStatus | null {
  if (order.status === 'betaald') return order.delivery.method === 'afhalen' ? 'klaar' : 'verzonden';
  if (order.status === 'klaar') return 'afgehaald';
  return null;
}

/** Statuses that make sense for the delivery method of this order. */
export function statusOptions(order: Order): OrderStatus[] {
  return order.delivery.method === 'afhalen'
    ? ['betaald', 'klaar', 'afgehaald', 'geannuleerd']
    : ['betaald', 'verzonden', 'geannuleerd'];
}

export interface LowStockItem {
  product: Product;
  variant: ProductVariant;
}

export function lowStockItems(products: Product[]): LowStockItem[] {
  return products
    .flatMap((product) =>
      product.variants
        .filter((variant) => variant.stock <= LOW_STOCK_THRESHOLD)
        .map((variant) => ({ product, variant })),
    )
    .sort((a, b) => a.variant.stock - b.variant.stock);
}

export function revenueThisMonth(orders: Order[], now = new Date()): number {
  return orders
    .filter((order) => {
      const date = new Date(order.createdAt);
      return order.status !== 'geannuleerd' && date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    })
    .reduce((sum, order) => sum + order.total, 0);
}
