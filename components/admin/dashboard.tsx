'use client';

import Link from 'next/link';
import { useState, useSyncExternalStore, type ReactNode } from 'react';
import { ProductImage } from '@/components/product-image';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/ui/dialog';
import { AlertIcon, ArrowRightIcon, ChevronRightIcon, PackageIcon, RefreshIcon, TagIcon, UsersIcon } from '@/components/ui/icons';
import { Skeleton, StatusPill } from '@/components/ui/misc';
import { useToast } from '@/components/ui/toast';
import { lowStockItems, revenueThisMonth } from '@/lib/admin-helpers';
import { resetDemo } from '@/lib/data/demo';
import { formatDateTime, formatPrice } from '@/lib/format';
import { useOrders, useProducts, useUsers } from '@/lib/hooks/use-data';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import { cn } from '@/lib/utils';
import { AdminCard, AdminPageHeader } from './admin-shell';
import { NextStatusButton, useOrderStatusChange } from './order-actions';

const noop = () => () => {};

function useGreeting() {
  return useSyncExternalStore(
    noop,
    () => {
      const hour = new Date().getHours();
      return hour < 12 ? t.admin.dashboard.morning : hour < 18 ? t.admin.dashboard.afternoon : t.admin.dashboard.evening;
    },
    () => t.admin.dashboard.afternoon,
  );
}

export function Dashboard() {
  const greeting = useGreeting();
  const { orders, loading: ordersLoading } = useOrders();
  const { products, loading: productsLoading } = useProducts({ includeHidden: true });
  const { users } = useUsers();
  const { change, busy, dialog } = useOrderStatusChange();
  const toast = useToast();
  const [resetOpen, setResetOpen] = useState(false);
  const [resetting, setResetting] = useState(false);

  const newOrders = orders.filter((o) => o.status === 'betaald');
  const readyOrders = orders.filter((o) => o.status === 'klaar');
  const low = lowStockItems(products);
  const loading = ordersLoading || productsLoading;

  return (
    <div>
      <AdminPageHeader title={t.admin.dashboard.greeting(greeting)} intro={t.admin.dashboard.intro} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Stat
          href={`${routes.admin.orders}?status=betaald`}
          label={t.admin.dashboard.newOrders}
          hint={t.admin.dashboard.newOrdersHint}
          value={loading ? null : newOrders.length}
          highlight={newOrders.length > 0}
        />
        <Stat
          href={`${routes.admin.orders}?status=klaar`}
          label={t.admin.dashboard.readyOrders}
          hint={t.admin.dashboard.readyOrdersHint}
          value={loading ? null : readyOrders.length}
        />
        <Stat
          href={routes.admin.products}
          label={t.admin.dashboard.lowStock}
          hint={t.admin.dashboard.lowStockHint(low.length)}
          value={loading ? null : low.length}
          warn={low.length > 0}
        />
        <Stat label={t.admin.dashboard.revenue} hint={t.admin.dashboard.revenueHint} value={loading ? null : formatPrice(revenueThisMonth(orders))} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <BigTile href={routes.admin.products} icon={<TagIcon />} title={t.admin.dashboard.tiles.products.title} text={t.admin.dashboard.tiles.products.text} count={products.length} />
        <BigTile href={routes.admin.orders} icon={<PackageIcon />} title={t.admin.dashboard.tiles.orders.title} text={t.admin.dashboard.tiles.orders.text} count={orders.length} />
        <BigTile href={routes.admin.customers} icon={<UsersIcon />} title={t.admin.dashboard.tiles.customers.title} text={t.admin.dashboard.tiles.customers.text} count={users.length} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <AdminCard>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-ink-50">{t.admin.dashboard.latestOrders}</h2>
            <Link href={routes.admin.orders} className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold text-accent-ink hover:underline">
              {t.admin.dashboard.allOrders} <ChevronRightIcon size={16} />
            </Link>
          </div>
          {loading ? (
            <div className="mt-4 flex flex-col gap-3">
              <Skeleton className="h-20 rounded-xl" />
              <Skeleton className="h-20 rounded-xl" />
            </div>
          ) : newOrders.length === 0 ? (
            <p className="mt-4 rounded-xl bg-ink-850 p-4 text-[15px] text-ink-300">{t.admin.dashboard.noNewOrders}</p>
          ) : (
            <ul className="mt-3 flex flex-col gap-2">
              {newOrders.slice(0, 4).map((order) => (
                <li key={order.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-ink-850 p-3.5">
                  <Link href={routes.admin.order(order.id)} className="min-w-0 flex-1 rounded-lg">
                    <p className="font-semibold text-ink-50">{order.customer.name}</p>
                    <p className="mt-0.5 text-sm text-ink-400">
                      {order.number} · {formatDateTime(order.createdAt)} · {t.delivery[order.delivery.method]}
                    </p>
                  </Link>
                  <NextStatusButton order={order} onChange={change} disabled={busy} className="min-h-11 text-sm" />
                </li>
              ))}
            </ul>
          )}
        </AdminCard>

        <AdminCard>
          <h2 className="text-lg font-semibold text-ink-50">{t.admin.dashboard.lowStockTitle}</h2>
          {loading ? (
            <div className="mt-4 flex flex-col gap-3">
              <Skeleton className="h-14 rounded-xl" />
              <Skeleton className="h-14 rounded-xl" />
            </div>
          ) : low.length === 0 ? (
            <p className="mt-4 rounded-xl bg-ink-850 p-4 text-[15px] text-ink-300">{t.admin.dashboard.noLowStock}</p>
          ) : (
            <ul className="mt-3 flex flex-col">
              {low.slice(0, 6).map(({ product, variant }) => (
                <li key={`${product.id}:${variant.id}`}>
                  <Link
                    href={routes.admin.editProduct(product.id)}
                    className="flex min-h-14 items-center gap-3 rounded-xl px-2 py-1.5 transition-colors hover:bg-ink-50/[0.03]"
                  >
                    <ProductImage image={product.images[0]} sizes="40px" className="size-10 shrink-0 rounded-lg bg-ink-800 object-cover" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-medium text-ink-100">{product.name}</span>
                      <span className="text-sm text-ink-400">{variant.label}</span>
                    </span>
                    <span
                      className={cn(
                        'shrink-0 rounded-full px-2.5 py-1 text-[13px] font-semibold',
                        variant.stock === 0 ? 'bg-danger/15 text-danger' : 'bg-warning/15 text-warning',
                      )}
                    >
                      {variant.stock === 0 ? t.admin.products.outOfStock : t.admin.dashboard.left(variant.stock)}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </AdminCard>
      </div>

      {readyOrders.length > 0 && (
        <AdminCard className="mt-4">
          <h2 className="text-lg font-semibold text-ink-50">{t.admin.dashboard.readyOrders}</h2>
          <ul className="mt-3 flex flex-col gap-2">
            {readyOrders.slice(0, 4).map((order) => (
              <li key={order.id} className="flex flex-wrap items-center gap-3 rounded-xl bg-ink-850 p-3.5">
                <Link href={routes.admin.order(order.id)} className="min-w-0 flex-1">
                  <p className="font-semibold text-ink-50">{order.customer.name}</p>
                  <p className="mt-0.5 text-sm text-ink-400">{order.number}</p>
                </Link>
                <StatusPill status={order.status} />
                <NextStatusButton order={order} onChange={change} disabled={busy} className="min-h-11 text-sm" />
              </li>
            ))}
          </ul>
        </AdminCard>
      )}

      <AdminCard className="mt-8 border-dashed bg-transparent">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertIcon size={22} className="mt-0.5 shrink-0 text-warning" />
            <div>
              <h2 className="font-semibold text-ink-50">{t.admin.dashboard.demoTitle}</h2>
              <p className="mt-1 max-w-lg text-[15px] text-ink-400">{t.admin.dashboard.demoText}</p>
            </div>
          </div>
          <Button variant="outline" font="body" shape="soft" icon={<RefreshIcon size={18} />} onClick={() => setResetOpen(true)} className="shrink-0">
            {t.admin.dashboard.reset}
          </Button>
        </div>
      </AdminCard>

      {dialog}
      <ConfirmDialog
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title={t.admin.dashboard.resetTitle}
        text={t.admin.dashboard.resetText}
        confirmLabel={t.admin.dashboard.resetConfirm}
        busy={resetting}
        onConfirm={async () => {
          setResetting(true);
          await resetDemo();
          setResetting(false);
          setResetOpen(false);
          toast({ title: t.admin.dashboard.resetDone });
        }}
      />
    </div>
  );
}

function Stat({
  label,
  hint,
  value,
  href,
  highlight,
  warn,
}: {
  label: string;
  hint: string;
  value: ReactNode | null;
  href?: string;
  highlight?: boolean;
  warn?: boolean;
}) {
  const content = (
    <>
      <p className="text-sm font-medium text-ink-300">{label}</p>
      {value === null ? (
        <Skeleton className="mt-2 h-9 w-16" />
      ) : (
        <p className={cn('mt-1 break-words text-[1.5rem] font-semibold leading-tight tracking-tight tabular min-[400px]:text-[1.75rem] sm:text-[2rem]', highlight ? 'text-accent-ink' : warn ? 'text-warning' : 'text-ink-50')}>
          {value}
        </p>
      )}
      <p className="mt-1 text-[13px] leading-snug text-ink-500">{hint}</p>
    </>
  );
  const className = cn(
    'block rounded-2xl border bg-ink-900 p-4 transition-colors sm:p-5',
    highlight ? 'border-accent-line' : 'border-ink-800',
    href && 'hover:border-ink-600',
  );
  return href ? (
    <Link href={href} className={className}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}

function BigTile({ href, icon, title, text, count }: { href: string; icon: ReactNode; title: string; text: string; count: number }) {
  return (
    <Link
      href={href}
      className="group flex min-h-24 items-center gap-4 rounded-2xl border border-ink-800 bg-ink-900 p-5 transition-[border-color,background-color] hover:border-ink-600 hover:bg-ink-850"
    >
      <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-ink [&_svg]:size-6">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="flex items-baseline gap-2">
          <span className="text-lg font-semibold text-ink-50">{title}</span>
          <span className="text-sm text-ink-500 tabular">{count}</span>
        </span>
        <span className="mt-0.5 block text-sm leading-snug text-ink-400">{text}</span>
      </span>
      <ArrowRightIcon size={20} className="shrink-0 text-ink-500 transition-transform group-hover:translate-x-0.5 group-hover:text-ink-200" />
    </Link>
  );
}
