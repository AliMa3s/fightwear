'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { getVersion, subscribe, type DataTopic } from '@/lib/data/events';
import { getOrder, getOrders, getOrdersForUser } from '@/lib/data/orders';
import { getProduct, getProducts } from '@/lib/data/products';
import { DEFAULT_CONTACT, getContact } from '@/lib/data/contact';
import { getSizeTables } from '@/lib/data/size-tables';
import { getUsers } from '@/lib/data/users';
import type { ContactInfo, Order, OrderStatus, Product, SizeTable, User } from '@/lib/types';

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

/**
 * Products from the store. With a `placeholder` (the seed catalog) pages can render
 * real content during the static pre-render; the stored data replaces it once loaded.
 */
export function useProducts(options: { includeHidden?: boolean; placeholder?: Product[] } = {}) {
  const includeHidden = options.includeHidden ?? false;
  const version = useDataVersion('products');
  const { data, loading } = useResource<Product[]>(`products:${includeHidden}`, version, () =>
    getProducts({ includeHidden }),
  );
  return {
    products: data ?? options.placeholder ?? [],
    loading: loading && !options.placeholder,
  };
}

export function useProduct(
  id: string | null,
  options: { includeHidden?: boolean; placeholder?: Product | null } = {},
) {
  const includeHidden = options.includeHidden ?? false;
  const version = useDataVersion('products');
  const { data, loading } = useResource<Product | null>(id === null ? null : `product:${id}:${includeHidden}`, version, () =>
    id ? getProduct(id, { includeHidden }) : Promise.resolve(null),
  );
  const placeholder = options.placeholder ?? null;
  return {
    product: data !== undefined ? data : placeholder,
    loading: loading && !placeholder,
  };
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

/** All size tables (defaults until they are edited in Beheer). */
export function useSizeTables() {
  const version = useDataVersion('sizeTables');
  const { data, loading } = useResource<SizeTable[]>('size-tables', version, getSizeTables);
  return { tables: data ?? [], loading };
}

/** Contact page content and pickup point; the defaults show until the stored version is read. */
export function useContactInfo() {
  const version = useDataVersion('contact');
  const { data, loading } = useResource<ContactInfo>('contact', version, getContact);
  return { contact: data ?? DEFAULT_CONTACT, loading };
}

export function useUsers() {
  const version = useDataVersion('users');
  const { data, loading } = useResource<User[]>('users', version, () => getUsers());
  return { users: data ?? [], loading };
}
