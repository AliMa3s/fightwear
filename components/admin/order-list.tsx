'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';
import { PackageIcon, SearchIcon, StoreIcon, TruckIcon } from '@/components/ui/icons';
import { EmptyState, Skeleton, StatusPill } from '@/components/ui/misc';
import { formatDateTime, formatPrice } from '@/lib/format';
import { useOrders } from '@/lib/hooks/use-data';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import type { Order, OrderStatus } from '@/lib/types';
import { cn, matchesSearch } from '@/lib/utils';
import { AdminPageHeader } from './admin-shell';
import { NextStatusButton, StatusSelect, useOrderStatusChange } from './order-actions';

const STATUSES: OrderStatus[] = ['betaald', 'klaar', 'verzonden', 'afgehaald', 'geannuleerd'];

function isStatus(value: string | null): value is OrderStatus {
  return !!value && (STATUSES as string[]).includes(value);
}

export function OrderList() {
  const initialStatus = useSearchParams().get('status');
  const [status, setStatus] = useState<OrderStatus | null>(isStatus(initialStatus) ? initialStatus : null);
  const [query, setQuery] = useState('');
  const { orders, loading } = useOrders();
  const { change, busy, dialog } = useOrderStatusChange();

  const counts = useMemo(() => {
    const map = new Map<OrderStatus, number>();
    orders.forEach((o) => map.set(o.status, (map.get(o.status) ?? 0) + 1));
    return map;
  }, [orders]);

  const filtered = orders.filter(
    (o) =>
      (!status || o.status === status) &&
      (!query.trim() || matchesSearch(`${o.number} ${o.customer.name} ${o.customer.email} ${o.customer.childName}`, query)),
  );

  return (
    <div>
      <AdminPageHeader title={t.admin.orders.title} intro={t.admin.orders.intro} />

      <div className="relative">
        <label htmlFor="admin-order-search" className="sr-only">
          {t.admin.orders.search}
        </label>
        <SearchIcon size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          id="admin-order-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.admin.orders.search}
          className="h-12 w-full rounded-xl border border-ink-700 bg-ink-900 pl-11 pr-4 text-base text-ink-50 placeholder:text-ink-500 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15"
        />
      </div>

      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {[null, ...STATUSES].map((s) => {
          const active = status === s;
          const count = s ? (counts.get(s) ?? 0) : orders.length;
          return (
            <button
              key={s ?? 'all'}
              type="button"
              aria-pressed={active}
              onClick={() => setStatus(s)}
              className={cn(
                'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[15px] font-medium transition-colors',
                active ? 'border-ink-50 bg-ink-50 text-ink-950' : 'border-ink-700 text-ink-200 hover:border-ink-500',
              )}
            >
              {s ? t.statuses[s] : t.admin.orders.all}
              <span
                className={cn(
                  'min-w-6 rounded-full px-1.5 text-center text-[13px] tabular',
                  active ? 'bg-ink-950/10 text-ink-700' : s === 'betaald' && count > 0 ? 'bg-accent text-accent-fg' : 'text-ink-500',
                )}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        {loading ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 3 }, (_, i) => (
              <Skeleton key={i} className="h-36 rounded-2xl" />
            ))}
          </div>
        ) : orders.length === 0 ? (
          <EmptyState icon={<PackageIcon />} title={t.admin.orders.emptyTitle} text={t.admin.orders.emptyText} />
        ) : filtered.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-ink-700 p-8 text-center text-[15px] text-ink-400">{t.admin.orders.emptyFiltered}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {filtered.map((order) => (
              <OrderRow key={order.id} order={order} onChange={change} busy={busy} />
            ))}
          </ul>
        )}
      </div>
      {dialog}
    </div>
  );
}

function OrderRow({ order, onChange, busy }: { order: Order; onChange: (order: Order, status: OrderStatus) => void; busy: boolean }) {
  const count = order.lines.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <li className="rounded-2xl border border-ink-800 bg-ink-900 p-4 sm:p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <Link href={routes.admin.order(order.id)} className="group min-w-0 flex-1">
          <p className="flex flex-wrap items-center gap-x-2 text-sm text-ink-400">
            <span className="font-semibold text-ink-200">{order.number}</span>
            <span aria-hidden="true">·</span>
            <span>{formatDateTime(order.createdAt)}</span>
          </p>
          <p className="mt-1 text-lg font-semibold text-ink-50 group-hover:underline group-hover:decoration-ink-500 group-hover:underline-offset-4">
            {order.customer.name}
          </p>
          {order.customer.childName && <p className="text-sm text-ink-400">{order.customer.childName}</p>}
          <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-ink-300">
            <span className="inline-flex items-center gap-1.5">
              {order.delivery.method === 'afhalen' ? <StoreIcon size={16} /> : <TruckIcon size={16} />}
              {t.delivery[order.delivery.method]}
            </span>
            <span>{t.common.items(count)}</span>
            <span className="font-semibold text-ink-50 tabular">{formatPrice(order.total)}</span>
          </p>
        </Link>
        <StatusPill status={order.status} />
      </div>
      <div className="mt-4 flex flex-col gap-2 border-t border-ink-800 pt-4 sm:flex-row sm:items-center">
        <NextStatusButton order={order} onChange={onChange} disabled={busy} className="sm:order-2" />
        <StatusSelect order={order} onChange={onChange} disabled={busy} className="sm:order-1 sm:w-56" />
        <Link
          href={routes.admin.order(order.id)}
          className="inline-flex min-h-12 items-center justify-center rounded-xl px-4 text-[15px] font-medium text-ink-300 transition-colors hover:bg-ink-50/[0.04] hover:text-ink-50 sm:order-3 sm:ml-auto"
        >
          {t.admin.orders.details}
        </Link>
      </div>
    </li>
  );
}
