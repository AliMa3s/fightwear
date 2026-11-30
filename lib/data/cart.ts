/**
 * Shopping cart (stays in this browser — also in the real version).
 */
import type { CartItem } from '@/lib/types';
import { notify } from './events';
import { ensureSeeded, KEYS, readJSON, removeKey, writeJSON } from './storage';

export async function getCart(): Promise<CartItem[]> {
  ensureSeeded();
  const items = readJSON<CartItem[]>(KEYS.cart, []);
  return Array.isArray(items) ? items.filter((item) => item && item.quantity > 0) : [];
}

export async function saveCart(items: CartItem[]): Promise<void> {
  writeJSON(KEYS.cart, items.filter((item) => item.quantity > 0));
  notify('cart');
}

export async function clearCart(): Promise<void> {
  removeKey(KEYS.cart);
  notify('cart');
}
