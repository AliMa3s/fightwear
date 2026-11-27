import { siteConfig } from '@/config/site';
import { includedVat } from './format';
import { getPrice, type PriceInfo } from './pricing';
import type { CartItem, CustomerType, DeliveryMethod, Product, ProductVariant } from './types';

export interface CartLine {
  item: CartItem;
  product: Product | null;
  variant: ProductVariant | null;
  price: PriceInfo | null;
  /** False when the product was removed, hidden or the size is sold out. */
  available: boolean;
  /** Quantity that can actually be ordered. */
  quantity: number;
  lineTotal: number;
  normalLineTotal: number;
}

export function buildCartLines(
  items: CartItem[],
  products: Product[],
  customerType: CustomerType | null | undefined,
): CartLine[] {
  return items.map((item) => {
    const product = products.find((p) => p.id === item.productId && p.visible) ?? null;
    const variant = product?.variants.find((v) => v.id === item.variantId) ?? null;
    const price = product ? getPrice(product, customerType) : null;
    const stock = variant?.stock ?? 0;
    const quantity = Math.min(item.quantity, stock);
    const available = !!product && !!variant && stock > 0;
    return {
      item,
      product,
      variant,
      price,
      available,
      quantity: available ? quantity : 0,
      lineTotal: available && price ? price.price * quantity : 0,
      normalLineTotal: available && price ? price.normalPrice * quantity : 0,
    };
  });
}

export interface CartTotals {
  count: number;
  subtotal: number;
  normalSubtotal: number;
  savings: number;
  shipping: number;
  total: number;
  vat: number;
}

export function shippingCost(method: DeliveryMethod): number {
  return method === 'verzending' ? siteConfig.shipping.flatRate : 0;
}

export function cartTotals(lines: CartLine[], delivery: DeliveryMethod | null = null): CartTotals {
  const available = lines.filter((line) => line.available);
  const subtotal = available.reduce((sum, line) => sum + line.lineTotal, 0);
  const normalSubtotal = available.reduce((sum, line) => sum + line.normalLineTotal, 0);
  const shipping = delivery ? shippingCost(delivery) : 0;
  const total = subtotal + shipping;
  return {
    count: available.reduce((sum, line) => sum + line.quantity, 0),
    subtotal,
    normalSubtotal,
    savings: normalSubtotal - subtotal,
    shipping,
    total,
    vat: includedVat(total),
  };
}

/** Add to cart, merging with an existing line and never exceeding the stock. */
export function addItem(items: CartItem[], add: CartItem, maxStock: number): { items: CartItem[]; added: number } {
  const existing = items.find((i) => i.productId === add.productId && i.variantId === add.variantId);
  const current = existing?.quantity ?? 0;
  const next = Math.min(maxStock, current + add.quantity);
  const added = Math.max(0, next - current);
  if (existing) {
    return {
      items: items.map((i) => (i === existing ? { ...i, quantity: next } : i)),
      added,
    };
  }
  return { items: added > 0 ? [...items, { ...add, quantity: next }] : items, added };
}
