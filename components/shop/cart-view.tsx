'use client';

import { useAuth } from '@/components/providers/auth-provider';
import { useCart, useCartLines } from '@/components/providers/cart-provider';
import { ButtonLink } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { ArrowLeftIcon, BagIcon, LockIcon, StoreIcon, TruckIcon } from '@/components/ui/icons';
import { EmptyState, MethodBadge, Skeleton } from '@/components/ui/misc';
import { siteConfig } from '@/config/site';
import type { CartLine } from '@/lib/cart';
import { formatPrice } from '@/lib/format';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import { CartLineRow } from './cart-line';

export function CartView() {
  const { lines, totals, ready } = useCartLines();
  const { remove, restore } = useCart();
  const { user } = useAuth();
  const toast = useToast();

  const handleRemove = async (line: CartLine) => {
    const removed = await remove(line.item.productId, line.item.variantId);
    if (removed && line.product) {
      toast({
        tone: 'info',
        title: t.cart.removedToast(line.product.name),
        action: { label: t.cart.undo, onClick: () => void restore(removed.item, removed.index) },
      });
    }
  };

  if (!ready) {
    return (
      <div className="wrap pt-8 sm:pt-12" aria-hidden="true">
        <Skeleton className="h-14 w-72" />
        <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_24rem]">
          <div className="flex flex-col gap-6">
            {[0, 1].map((i) => (
              <div key={i} className="flex gap-5">
                <Skeleton className="size-28 rounded-lg" />
                <div className="flex flex-1 flex-col gap-3">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-1/4" />
                  <Skeleton className="mt-auto h-11 w-32" />
                </div>
              </div>
            ))}
          </div>
          <Skeleton className="h-80 rounded-2xl" />
        </div>
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="wrap">
        <EmptyState
          icon={<BagIcon />}
          title={t.cart.emptyTitle}
          text={t.cart.emptyText}
          action={<ButtonLink href={routes.shop()}>{t.cart.emptyCta}</ButtonLink>}
        />
      </div>
    );
  }

  return (
    <div className="wrap pt-8 sm:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="heading text-[3.25rem] text-ink-50 sm:text-7xl">{t.cart.title}</h1>
        <p className="pb-1 text-[15px] text-ink-400">{t.common.items(totals.count)}</p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-12">
        <div>
          <ul className="divide-y divide-ink-800 border-y border-ink-800">
            {lines.map((line) => (
              <CartLineRow key={`${line.item.productId}:${line.item.variantId}`} line={line} onRemove={handleRemove} />
            ))}
          </ul>
          <ButtonLink href={routes.shop()} variant="ghost" font="body" className="-ml-4 mt-4" icon={<ArrowLeftIcon size={18} />}>
            {t.cart.continueShopping}
          </ButtonLink>
        </div>

        <aside className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
          <div className="rounded-2xl border border-ink-800 bg-ink-900 p-5 sm:p-6">
            <h2 className="heading text-3xl text-ink-50">{t.checkout.summary}</h2>
            <dl className="mt-5 flex flex-col gap-3 text-[15px]">
              <div className="flex justify-between gap-4">
                <dt className="text-ink-300">{t.cart.subtotal}</dt>
                <dd className="font-semibold text-ink-50 tabular">{formatPrice(totals.normalSubtotal)}</dd>
              </div>
              {totals.savings > 0 && (
                <div className="flex justify-between gap-4 text-accent-ink">
                  <dt>{user?.customerType === 'personeel' ? t.prices.staffPrice : t.prices.memberPrice}</dt>
                  <dd className="font-semibold tabular">− {formatPrice(totals.savings)}</dd>
                </div>
              )}
              <div className="flex justify-between gap-4">
                <dt className="text-ink-300">{t.cart.delivery}</dt>
                <dd className="text-right text-ink-300">
                  <span className="flex items-center justify-end gap-1.5">
                    <StoreIcon size={16} /> {t.checkout.free}
                  </span>
                  <span className="mt-0.5 flex items-center justify-end gap-1.5 text-sm text-ink-400">
                    <TruckIcon size={16} /> {formatPrice(siteConfig.shipping.flatRate)}
                  </span>
                </dd>
              </div>
              <div className="mt-2 flex items-baseline justify-between gap-4 border-t border-ink-800 pt-4">
                <dt className="font-semibold text-ink-50">{t.cart.total}</dt>
                <dd className="text-right">
                  <span className="font-display text-3xl font-bold text-ink-50 tabular">{formatPrice(totals.subtotal)}</span>
                  <span className="block text-sm text-ink-400">{t.common.inclVat}</span>
                </dd>
              </div>
            </dl>

            <ButtonLink href={user ? routes.checkout : routes.login(routes.checkout)} size="lg" block className="mt-6">
              {user ? t.cart.checkout : t.cart.loginToCheckout}
            </ButtonLink>
            {!user && <p className="mt-3 text-sm leading-relaxed text-ink-400">{t.cart.loginHint}</p>}

            <div className="mt-6 flex items-center justify-between gap-3 border-t border-ink-800 pt-5">
              <span className="flex items-center gap-1.5 text-sm text-ink-400">
                <LockIcon size={16} /> {t.cart.securePayment}
              </span>
              <span className="flex gap-1.5">
                <MethodBadge method="bancontact" />
                <MethodBadge method="wero" />
              </span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
