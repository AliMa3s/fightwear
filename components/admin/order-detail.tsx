'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { OrderLines } from '@/components/shop/order-summary';
import { ButtonLink } from '@/components/ui/button';
import { AlertIcon, ArrowLeftIcon, MailIcon, PhoneIcon, PinIcon, StoreIcon, TruckIcon } from '@/components/ui/icons';
import { CustomerTypeBadge, EmptyState, MethodBadge, Skeleton, StatusPill } from '@/components/ui/misc';
import { statusOptions } from '@/lib/admin-helpers';
import { formatDateTime, formatPrice } from '@/lib/format';
import { useOrder, useContactInfo } from '@/lib/hooks/use-data';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import { cn } from '@/lib/utils';
import { AdminCard } from './admin-shell';
import { useOrderStatusChange } from './order-actions';

export function OrderDetail() {
  const { contact } = useContactInfo();
  const id = useSearchParams().get('id');
  const { order, loading } = useOrder(id);
  const { change, busy, dialog } = useOrderStatusChange();

  if (loading) {
    return (
      <div aria-hidden="true">
        <Skeleton className="h-5 w-44" />
        <Skeleton className="mt-4 h-10 w-72" />
        <Skeleton className="mt-6 h-28 rounded-2xl" />
        <Skeleton className="mt-4 h-64 rounded-2xl" />
      </div>
    );
  }
  if (!order) {
    return (
      <EmptyState
        icon={<AlertIcon />}
        title={t.admin.orders.notFound}
        action={
          <ButtonLink href={routes.admin.orders} font="body" shape="soft">
            {t.admin.orders.backToList}
          </ButtonLink>
        }
      />
    );
  }

  const { customer, delivery } = order;

  return (
    <div>
      <Link href={routes.admin.orders} className="-ml-1 inline-flex min-h-11 items-center gap-2 text-[15px] text-ink-300 hover:text-ink-50">
        <ArrowLeftIcon size={18} />
        {t.admin.orders.backToList}
      </Link>
      <div className="mt-2 flex flex-wrap items-center gap-3">
        <h1 className="text-[1.75rem] font-semibold tracking-tight text-ink-50 sm:text-[2rem]">{order.number}</h1>
        <StatusPill status={order.status} />
      </div>
      <p className="mt-1 text-[15px] text-ink-400">
        {formatDateTime(order.createdAt)} · {formatPrice(order.total)}
      </p>

      <AdminCard className="mt-6">
        <h2 className="text-lg font-semibold text-ink-50">{t.admin.orders.changeStatus}</h2>
        <div role="radiogroup" aria-label={t.admin.orders.changeStatus} className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {statusOptions(order).map((status) => {
            const active = order.status === status;
            return (
              <button
                key={status}
                type="button"
                role="radio"
                aria-checked={active}
                disabled={busy}
                onClick={() => change(order, status)}
                className={cn(
                  'min-h-14 rounded-xl border px-3 text-[15px] font-semibold transition-colors disabled:opacity-60',
                  active
                    ? status === 'geannuleerd'
                      ? 'border-ink-500 bg-ink-700 text-ink-50'
                      : 'border-accent bg-accent text-accent-fg'
                    : status === 'geannuleerd'
                      ? 'border-ink-700 text-ink-400 hover:border-danger/50 hover:text-danger'
                      : 'border-ink-700 text-ink-200 hover:border-ink-400 hover:text-ink-50',
                )}
              >
                {t.statuses[status]}
              </button>
            );
          })}
        </div>
      </AdminCard>

      <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
        <AdminCard>
          <h2 className="text-lg font-semibold text-ink-50">{t.admin.orders.customer}</h2>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <p className="text-[17px] font-semibold text-ink-50">{customer.name}</p>
            <CustomerTypeBadge type={customer.customerType} />
          </div>
          {customer.childName && <p className="mt-1 text-[15px] text-ink-300">{customer.childName}</p>}
          <div className="mt-4 flex flex-col gap-1">
            <a href={`mailto:${customer.email}`} className="inline-flex min-h-11 items-center gap-2.5 text-[15px] text-ink-100 hover:text-accent-ink">
              <MailIcon size={18} className="text-ink-400" />
              {customer.email}
            </a>
            {customer.phone && (
              <a href={`tel:${customer.phone.replace(/\s/g, '')}`} className="inline-flex min-h-11 items-center gap-2.5 text-[15px] text-ink-100 hover:text-accent-ink">
                <PhoneIcon size={18} className="text-ink-400" />
                {customer.phone}
              </a>
            )}
          </div>
        </AdminCard>

        <AdminCard>
          <h2 className="text-lg font-semibold text-ink-50">{t.admin.orders.delivery}</h2>
          <p className="mt-3 flex items-center gap-2 text-[15px] font-semibold text-ink-50">
            {delivery.method === 'afhalen' ? <StoreIcon size={18} className="text-accent-ink" /> : <TruckIcon size={18} className="text-accent-ink" />}
            {t.delivery[delivery.method]}
          </p>
          <p className="mt-2 flex items-start gap-2 text-[15px] text-ink-300">
            <PinIcon size={18} className="mt-0.5 shrink-0 text-ink-400" />
            {delivery.address ? (
              <span>
                {delivery.address.street}
                <br />
                {delivery.address.postalCode} {delivery.address.city}
              </span>
            ) : (
              <span>{contact.pickupAddress}</span>
            )}
          </p>
          <div className="mt-4 border-t border-ink-800 pt-4">
            <p className="text-sm text-ink-400">{t.admin.orders.payment}</p>
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <MethodBadge method={order.paymentMethod} />
              <span className="font-mono text-[13px] text-ink-400">{order.paymentId}</span>
            </div>
          </div>
        </AdminCard>
      </div>

      {order.note && (
        <AdminCard className="mt-4 border-warning/30 bg-warning/[0.06]">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-warning">{t.admin.orders.note}</h2>
          <p className="mt-2 text-[15px] text-ink-100">“{order.note}”</p>
        </AdminCard>
      )}

      <AdminCard className="mt-4">
        <h2 className="mb-4 text-lg font-semibold text-ink-50">{t.admin.orders.items}</h2>
        <OrderLines order={order} />
      </AdminCard>

      <AdminCard className="mt-4">
        <h2 className="text-lg font-semibold text-ink-50">{t.admin.orders.history}</h2>
        <ol className="mt-4 flex flex-col gap-0">
          {[...order.history].reverse().map((entry, index) => (
            <li key={`${entry.status}-${entry.at}`} className="relative flex gap-3 pb-5 last:pb-0">
              {index < order.history.length - 1 && <span aria-hidden="true" className="absolute left-[7px] top-5 h-full w-0.5 bg-ink-800" />}
              <span className={cn('relative mt-1.5 size-4 shrink-0 rounded-full border-2', index === 0 ? 'border-accent bg-accent' : 'border-ink-600 bg-ink-900')} />
              <div>
                <p className="text-[15px] font-semibold text-ink-50">{t.statuses[entry.status]}</p>
                <p className="text-sm text-ink-400">{formatDateTime(entry.at)}</p>
              </div>
            </li>
          ))}
        </ol>
      </AdminCard>
      {dialog}
    </div>
  );
}
