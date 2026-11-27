'use client';

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { addItem, buildCartLines, cartTotals } from '@/lib/cart';
import { getCart, saveCart } from '@/lib/data/cart';
import { useDataVersion, useProducts } from '@/lib/hooks/use-data';
import type { CartItem, DeliveryMethod } from '@/lib/types';
import { useAuth } from './auth-provider';

interface CartContextValue {
  items: CartItem[];
  ready: boolean;
  /** Total number of pieces in the cart. */
  count: number;
  /** Adds up to the available stock; resolves to the number actually added. */
  add: (item: CartItem, maxStock: number) => Promise<number>;
  setQuantity: (productId: string, variantId: string, quantity: number) => Promise<void>;
  remove: (productId: string, variantId: string) => Promise<{ item: CartItem; index: number } | null>;
  restore: (item: CartItem, index: number) => Promise<void>;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

const sameLine = (item: CartItem, productId: string, variantId: string) =>
  item.productId === productId && item.variantId === variantId;

export function CartProvider({ children }: { children: ReactNode }) {
  const version = useDataVersion('cart');
  const [state, setState] = useState<{ items: CartItem[]; ready: boolean }>({ items: [], ready: false });
  const [isOpen, setOpen] = useState(false);

  useEffect(() => {
    let active = true;
    getCart().then((items) => {
      if (active) setState({ items, ready: true });
    });
    return () => {
      active = false;
    };
  }, [version]);

  const commit = useCallback(async (items: CartItem[]) => {
    setState({ items, ready: true });
    await saveCart(items);
  }, []);

  const add = useCallback(
    async (item: CartItem, maxStock: number) => {
      const current = await getCart();
      const result = addItem(current, item, maxStock);
      await commit(result.items);
      return result.added;
    },
    [commit],
  );

  const setQuantity = useCallback(
    async (productId: string, variantId: string, quantity: number) => {
      const current = await getCart();
      await commit(
        quantity <= 0
          ? current.filter((i) => !sameLine(i, productId, variantId))
          : current.map((i) => (sameLine(i, productId, variantId) ? { ...i, quantity } : i)),
      );
    },
    [commit],
  );

  const remove = useCallback(
    async (productId: string, variantId: string) => {
      const current = await getCart();
      const index = current.findIndex((i) => sameLine(i, productId, variantId));
      if (index === -1) return null;
      const item = current[index];
      await commit(current.filter((_, i) => i !== index));
      return { item, index };
    },
    [commit],
  );

  const restore = useCallback(
    async (item: CartItem, index: number) => {
      const current = await getCart();
      if (current.some((i) => sameLine(i, item.productId, item.variantId))) return;
      const next = [...current];
      next.splice(Math.min(index, next.length), 0, item);
      await commit(next);
    },
    [commit],
  );

  const openCart = useCallback(() => setOpen(true), []);
  const closeCart = useCallback(() => setOpen(false), []);

  const value = useMemo<CartContextValue>(
    () => ({
      items: state.items,
      ready: state.ready,
      count: state.items.reduce((sum, item) => sum + item.quantity, 0),
      add,
      setQuantity,
      remove,
      restore,
      isOpen,
      openCart,
      closeCart,
    }),
    [state, add, setQuantity, remove, restore, isOpen, openCart, closeCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used inside <CartProvider>');
  return context;
}

/** Cart lines joined with live product data and the customer's own prices. */
export function useCartLines(delivery: DeliveryMethod | null = null) {
  const { items, ready } = useCart();
  const { products, loading } = useProducts();
  const { user, ready: authReady } = useAuth();
  const customerType = user?.customerType ?? null;

  return useMemo(() => {
    const lines = buildCartLines(items, products, customerType);
    return {
      lines,
      totals: cartTotals(lines, delivery),
      ready: ready && !loading && authReady,
    };
  }, [items, products, customerType, delivery, ready, loading, authReady]);
}
