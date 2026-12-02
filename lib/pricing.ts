import type { CustomerType, Product } from './types';

export interface PriceInfo {
  /** Price this customer pays per unit. */
  price: number;
  /** The normal price (shown struck through when discounted). */
  normalPrice: number;
  label: 'Ledenprijs' | 'Personeelsprijs' | null;
  discounted: boolean;
}

/**
 * Discounts depend only on the customer type set by the admin — no codes.
 * Staff always get at least the member price.
 * Switched off for now (MEMBER_PRICES): everyone pays the normal price.
 */
const MEMBER_PRICES = false;

export function getPrice(
  product: Pick<Product, 'price' | 'discount'>,
  customerType: CustomerType | null | undefined,
): PriceInfo {
  const normalPrice = product.price;
  const base: PriceInfo = { price: normalPrice, normalPrice, label: null, discounted: false };
  const discount = product.discount;
  if (!MEMBER_PRICES || !discount || !customerType || customerType === 'klant') return base;

  if (customerType === 'abonnee') {
    return discount.memberPrice < normalPrice
      ? { price: discount.memberPrice, normalPrice, label: 'Ledenprijs', discounted: true }
      : base;
  }

  const staff = Math.min(discount.staffPrice, discount.memberPrice);
  return staff < normalPrice
    ? { price: staff, normalPrice, label: 'Personeelsprijs', discounted: true }
    : base;
}

/** Lowest price shown on a product (used for sorting). */
export function sortPrice(product: Pick<Product, 'price' | 'discount'>, customerType: CustomerType | null | undefined) {
  return getPrice(product, customerType).price;
}
