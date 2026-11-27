'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { getVersion, subscribe, type DataTopic } from '@/lib/data/events';
import { getOrder, getOrders, getOrdersForUser } from '@/lib/data/orders';
import { getProduct, getProducts } from '@/lib/data/products';
import { getUsers } from '@/lib/data/users';
import type { Order, OrderStatus, Product, User } from '@/lib/types';

/** Re-renders when data of a topic changes (in this tab or another tab). */
export function useDataVersion(topic: DataTopic): number {
  return useSyncExternalStore(
    (onChange) => subscribe(topic, onChange),
    () => getVersion(topic),
    () => 0,
  );
}

const noopSubscribe = () => () => {};

/** False during the static pre-render and hydration, true afterwards. */
export function useIsClient(): boolean {
  return useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
}

interface ResourceState<T> {
  identity: string;
  data?: T;
  error?: unknown;
}

/**
 * Loads async data for an identity (e.g. a product id) and reloads it when `version`
 * changes, keeping the previous data on screen while it refreshes.
 */
export function useResource<T>(identity: string | null, version: number | string, load: () => Promise<T>) {
  const loadRef = useRef(load);
  useEffect(() => {
    loadRef.current = load;
  });

  const [state, setState] = useState<ResourceState<T> | null>(null);

  useEffect(() => {
    if (identity === null) return;
    let cancelled = false;
    loadRef.current().then(
      (data) => {
        if (!cancelled) setState({ identity, data });
      },
      (error: unknown) => {
        if (!cancelled) setState({ identity, error });
      },
    );
    return () => {
      cancelled = true;
    };
  }, [identity, version]);

  const current = state && state.identity === identity ? state : null;
  return {
    data: current?.data,
    error: current?.error,
    loading: identity !== null && current === null,
  };
}

export function useProducts(options: { includeHidden?: boolean } = {}) {
  const includeHidden = options.includeHidden ?? false;
  const version = useDataVersion('products');
  const { data, loading } = useResource<Product[]>(`products:${includeHidden}`, version, () =>
    getProducts({ includeHidden }),
  );
  return { products: data ?? [], loading };
}

export function useProduct(id: string | null, options: { includeHidden?: boolean } = {}) {
  const includeHidden = options.includeHidden ?? false;
  const version = useDataVersion('products');
  const { data, loading } = useResource<Product | null>(id === null ? null : `product:${id}:${includeHidden}`, version, () =>
    id ? getProduct(id, { includeHidden }) : Promise.resolve(null),
  );
  return { product: data ?? null, loading };
}

export function useOrders(status: OrderStatus | null = null) {
  const version = useDataVersion('orders');
  const { data, loading } = useResource<Order[]>(`orders:${status ?? 'all'}`, version, () => getOrders({ status }));
  return { orders: data ?? [], loading };
}

export function useUserOrders(userId: string | null) {
  const version = useDataVersion('orders');
  const { data, loading } = useResource<Order[]>(userId ? `user-orders:${userId}` : null, version, () =>
    userId ? getOrdersForUser(userId) : Promise.resolve([]),
  );
  return { orders: data ?? [], loading: loading || userId === null };
}

export function useOrder(id: string | null) {
  const version = useDataVersion('orders');
  const { data, loading } = useResource<Order | null>(id ? `order:${id}` : null, version, () =>
    id ? getOrder(id) : Promise.resolve(null),
  );
  return { order: data ?? null, loading };
}

export function useUsers() {
  const version = useDataVersion('users');
  const { data, loading } = useResource<User[]>('users', version, () => getUsers());
  return { users: data ?? [], loading };
}
