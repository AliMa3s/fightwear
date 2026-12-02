'use client';

import { useSearchParams } from 'next/navigation';
import { useAuth } from '@/components/providers/auth-provider';
import { ButtonLink } from '@/components/ui/button';
import { AlertIcon, CheckIcon, PinIcon, SearchIcon, StoreIcon, TruckIcon, XCircleIcon } from '@/components/ui/icons';
import { EmptyState, MethodBadge, Skeleton } from '@/components/ui/misc';
import { siteConfig } from '@/config/site';
import { formatDateTime } from '@/lib/format';
import { useOrder, useContactInfo } from '@/lib/hooks/use-data';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import type { Order, OrderStatus } from '@/lib/types';
import { cn } from '@/lib/utils';
import { OrderLines } from './order-summary';

export function OrderProgress({ order }: { order: Order }) {
  const steps: OrderStatus[] =
    order.delivery.method === 'afhalen' ? ['betaald', 'klaar', 'afgehaald'] : ['betaald', 'verzonden'];
  const reached = new Set(order.history.map((h) => h.status));
  if (order.status === 'geannuleerd') return null;
  const currentIndex = Math.max(...steps.map((s, i) => (reached.has(s) || order.status === s ? i : -1)));

  return (
    <ol className="flex items-start">
      {steps.map((step, index) => {
        const done = index <= currentIndex;
        return (
          <li key={step} className="relative flex flex-1 flex-col items-center text-center">
            {index > 0 && (
              <span
                aria-hidden="true"
                className={cn('absolute right-1/2 top-4 h-0.5 w-full -translate-y-1/2', index <= currentIndex ? 'bg-accent' : 'bg-ink-700')}
              />
            )}
            <span
              className={cn(
                'relative z-10 flex size-8 items-center justify-center rounded-full border-2 text-sm font-bold',
                done ? 'border-accent bg-accent text-accent-fg' : 'border-ink-600 bg-ink-900 text-ink-400',
              )}
            >
              {done ? <CheckIcon size={16} strokeWidth={3} /> : index + 1}
            </span>
            <span className={cn('mt-2 px-1 text-[13px] font-medium leading-tight', done ? 'text-ink-50' : 'text-ink-400')}>
              {t.order.steps[step as keyof typeof t.order.steps]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

export function OrderConfirmationView() {
  const { contact } = useContactInfo();
  const id = useSearchParams().get('id');
  const { user, ready } = useAuth();
  const { order, loading } = useOrder(id);

  if (!ready || loading) {
    return (
      <div className="wrap max-w-3xl pt-12" aria-hidden="true">
        <Skeleton className="mx-auto size-20 rounded-full" />
        <Skeleton className="mx-auto mt-6 h-12 w-72" />
        <Skeleton className="mx-auto mt-4 h-5 w-96 max-w-full" />
        <Skeleton className="mt-10 h-64 rounded-2xl" />
      </div>
    );
  }

  if (!order || order.customer.userId !== user?.id) {
    return (
      <div className="wrap">
        <EmptyState
          icon={<SearchIcon />}
          title={t.order.notFoundTitle}
          text={t.order.notFoundText}
          action={<ButtonLink href={routes.account}>{t.order.viewOrders}</ButtonLink>}
        />
      </div>
    );
  }

  const firstName = order.customer.name.split(' ')[0];
  const isPickup = order.delivery.method === 'afhalen';

  return (
    <div className="wrap max-w-3xl pt-10 sm:pt-14">
      <div className="text-center">
        <div className="relative mx-auto flex size-20 animate-pop items-center justify-center rounded-full bg-accent text-accent-fg shadow-[0_0_60px_-10px_var(--accent)]">
          <CheckIcon size={40} strokeWidth={2.8} />
        </div>
        <p className="eyebrow mt-6 text-accent-ink">{t.order.confirmedEyebrow}</p>
        <h1 className="heading mt-3 text-[3rem] text-ink-50 sm:text-7xl">{t.order.thanks(firstName)}</h1>
        <p className="mx-auto mt-4 max-w-md text-[17px] leading-relaxed text-ink-300">{t.order.confirmedText(order.number)}</p>
      </div>

      <div className="mt-10 rounded-2xl border border-ink-800 bg-ink-900 p-5 sm:p-7">
        <OrderProgress order={order} />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-ink-800 bg-ink-900 p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-display text-xl font-bold uppercase tracking-[0.03em] text-ink-50">
            {isPickup ? <StoreIcon size={20} className="text-accent-ink" /> : <TruckIcon size={20} className="text-accent-ink" />}
            {isPickup ? t.order.pickupTitle : t.order.shippingTitle}
          </h2>
          {isPickup ? (
            <p className="mt-3 text-[15px] leading-relaxed text-ink-300">{t.order.pickupText(contact.pickupAddress)}</p>
          ) : (
            <>
              <p className="mt-3 text-[15px] text-ink-300">{t.order.shippingText(siteConfig.shipping.deliveryTime)}</p>
              {order.delivery.address && (
                <p className="mt-3 flex items-start gap-2 text-[15px] text-ink-100">
                  <PinIcon size={18} className="mt-0.5 shrink-0 text-ink-400" />
                  <span>
                    {order.customer.name}
                    <br />
                    {order.delivery.address.street}
                    <br />
                    {order.delivery.address.postalCode} {order.delivery.address.city}
                  </span>
                </p>
              )}
            </>
          )}
        </div>
        <div className="rounded-2xl border border-ink-800 bg-ink-900 p-5 sm:p-6">
          <dl className="grid grid-cols-2 gap-4 text-[15px]">
            <div>
              <dt className="text-sm text-ink-400">{t.order.number}</dt>
              <dd className="mt-1 font-semibold text-ink-50">{order.number}</dd>
            </div>
            <div>
              <dt className="text-sm text-ink-400">{t.order.date}</dt>
              <dd className="mt-1 text-ink-100">{formatDateTime(order.createdAt)}</dd>
            </div>
            <div className="col-span-2">
              <dt className="text-sm text-ink-400">{t.order.payment}</dt>
              <dd className="mt-1.5">
                <MethodBadge method={order.paymentMethod} />
              </dd>
            </div>
          </dl>
          <p className="mt-4 text-sm text-ink-500">{t.order.emailNote}</p>
        </div>
      </div>

      <div className="mt-4 rounded-2xl border border-ink-800 bg-ink-900 p-5 sm:p-6">
        <h2 className="mb-4 font-display text-xl font-bold uppercase tracking-[0.03em] text-ink-50">{t.order.items}</h2>
        <OrderLines order={order} />
      </div>

      <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
        <ButtonLink href={routes.shop()} size="lg">
          {t.order.continueShopping}
        </ButtonLink>
        <ButtonLink href={routes.account} size="lg" variant="outline">
          {t.order.viewOrders}
        </ButtonLink>
      </div>
    </div>
  );
}

export function OrderFailedView() {
  const status = useSearchParams().get('status');
  const canceled = status === 'canceled';

  return (
    <div className="wrap max-w-2xl pt-10 sm:pt-16">
      <div className="rounded-2xl border border-ink-800 bg-ink-900 px-6 py-12 text-center sm:px-12">
        <div
          className={cn(
            'mx-auto flex size-20 animate-pop items-center justify-center rounded-full',
            canceled ? 'bg-ink-800 text-ink-200' : 'bg-danger/15 text-danger',
          )}
        >
          {canceled ? <XCircleIcon size={40} /> : <AlertIcon size={38} />}
        </div>
        <h1 className="heading mt-6 text-5xl text-ink-50 sm:text-6xl">{canceled ? t.order.canceledTitle : t.order.failedTitle}</h1>
        <p className="mx-auto mt-4 max-w-md text-[17px] leading-relaxed text-ink-300">
          {canceled ? t.order.canceledText : t.order.failedText}
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <ButtonLink href={routes.checkout} size="lg">
            {t.order.tryAgain}
          </ButtonLink>
          <ButtonLink href={routes.cart} size="lg" variant="outline">
            {t.order.backToCart}
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}
