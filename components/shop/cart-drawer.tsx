'use client';

import { useAuth } from '@/components/providers/auth-provider';
import { useCart, useCartLines } from '@/components/providers/cart-provider';
import { ButtonLink } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { BagIcon, StoreIcon } from '@/components/ui/icons';
import { EmptyState, Skeleton } from '@/components/ui/misc';
import { formatPrice } from '@/lib/format';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import { CartLineRow } from './cart-line';

export function CartDrawer() {
  const { isOpen, closeCart } = useCart();
  const { lines, totals, ready } = useCartLines();
  const { user } = useAuth();
  const isEmpty = ready && lines.length === 0;

  return (
    <Dialog
      open={isOpen}
      onClose={closeCart}
      side="right"
      title={
        <span className="flex items-baseline gap-2">
          {t.cart.drawerTitle}
          {totals.count > 0 && <span className="text-lg text-ink-400">({totals.count})</span>}
        </span>
      }
      footer={
        !isEmpty && ready ? (
          <div className="flex flex-col gap-3">
            {totals.savings > 0 && (
              <p className="flex items-center justify-between text-sm font-medium text-accent-ink">
                <span>{t.cart.savings(formatPrice(totals.savings))}</span>
              </p>
            )}
            <div className="flex items-baseline justify-between">
              <span className="text-[15px] text-ink-300">{t.cart.subtotal}</span>
              <span className="font-display text-2xl font-bold tabular text-ink-50">{formatPrice(totals.subtotal)}</span>
            </div>
            <p className="-mt-1 flex items-center gap-2 text-sm text-ink-400">
              <StoreIcon size={16} className="shrink-0" />
              {t.cart.deliveryHint} · {t.common.inclVat}
            </p>
            <ButtonLink
              href={user ? routes.checkout : routes.login(routes.checkout)}
              onClick={closeCart}
              size="lg"
              block
              className="mt-1"
            >
              {user ? t.cart.checkout : t.cart.loginToCheckout}
            </ButtonLink>
            <ButtonLink href={routes.cart} onClick={closeCart} variant="outline" block>
              {t.cart.viewCart}
            </ButtonLink>
          </div>
        ) : null
      }
    >
      {!ready ? (
        <div className="flex flex-col gap-5 py-5" aria-hidden="true">
          {[0, 1].map((i) => (
            <div key={i} className="flex gap-4">
              <Skeleton className="size-20 rounded-lg" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-3/4" />
                <Skeleton className="h-3 w-1/3" />
                <Skeleton className="mt-auto h-10 w-28" />
              </div>
            </div>
          ))}
        </div>
      ) : isEmpty ? (
        <EmptyState
          compact
          icon={<BagIcon />}
          title={t.cart.emptyTitle}
          text={t.cart.emptyText}
          action={
            <ButtonLink href={routes.shop()} onClick={closeCart}>
              {t.cart.emptyCta}
            </ButtonLink>
          }
        />
      ) : (
        <ul className="divide-y divide-ink-800">
          {lines.map((line) => (
            <CartLineRow key={`${line.item.productId}:${line.item.variantId}`} line={line} size="compact" onNavigate={closeCart} />
          ))}
        </ul>
      )}
    </Dialog>
  );
}
