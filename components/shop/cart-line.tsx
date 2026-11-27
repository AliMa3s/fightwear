'use client';

import Link from 'next/link';
import { ProductImage } from '@/components/product-image';
import { PriceLabel } from '@/components/price';
import { useCart } from '@/components/providers/cart-provider';
import { AlertIcon, TrashIcon } from '@/components/ui/icons';
import { QuantityStepper } from '@/components/ui/quantity';
import type { CartLine } from '@/lib/cart';
import { formatPrice } from '@/lib/format';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import { cn } from '@/lib/utils';

function variantText(line: CartLine) {
  if (!line.product || !line.variant || line.product.variantKind === 'geen') return null;
  const kind = line.product.variantKind === 'gewicht' ? t.product.weight : t.product.size;
  return t.cart.variant(kind, line.variant.label);
}

interface CartLineRowProps {
  line: CartLine;
  size?: 'compact' | 'full';
  onNavigate?: () => void;
  onRemove?: (line: CartLine) => void;
}

export function CartLineRow({ line, size = 'full', onNavigate, onRemove }: CartLineRowProps) {
  const { setQuantity, remove } = useCart();
  const compact = size === 'compact';
  const stock = line.variant?.stock ?? 0;
  const name = line.product?.name ?? t.cart.unavailable;

  const handleRemove = () => {
    if (onRemove) onRemove(line);
    else void remove(line.item.productId, line.item.variantId);
  };

  return (
    <li className={cn('flex gap-4', compact ? 'py-4' : 'py-5 sm:gap-5 sm:py-6')}>
      <Link
        href={line.product ? routes.product(line.product.id) : routes.shop()}
        onClick={onNavigate}
        className={cn('shrink-0 overflow-hidden rounded-lg bg-ink-850', compact ? 'size-20' : 'size-24 sm:size-28')}
        tabIndex={-1}
        aria-hidden="true"
      >
        <ProductImage
          image={line.product?.images[0]}
          sizes="112px"
          className={cn('size-full object-cover', !line.available && 'opacity-40 grayscale')}
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-start gap-2">
          <div className="min-w-0 flex-1">
            {line.product ? (
              <Link
                href={routes.product(line.product.id)}
                onClick={onNavigate}
                className="line-clamp-2 font-medium leading-snug text-ink-50 hover:text-ink-50 hover:underline hover:decoration-ink-500 hover:underline-offset-4"
              >
                {name}
              </Link>
            ) : (
              <p className="font-medium text-ink-300">{name}</p>
            )}
            <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-ink-400">
              {variantText(line) && <span>{variantText(line)}</span>}
              {line.available && line.price?.discounted && line.price.label && <PriceLabel label={line.price.label} />}
            </div>
          </div>
          <button
            type="button"
            onClick={handleRemove}
            aria-label={t.cart.removeItem(name)}
            className="-mr-2 -mt-2 flex size-11 shrink-0 items-center justify-center rounded-full text-ink-400 transition-colors hover:bg-ink-50/[0.06] hover:text-ink-100"
          >
            <TrashIcon size={19} />
          </button>
        </div>

        {line.available ? (
          <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
            <QuantityStepper
              size="sm"
              value={line.quantity}
              max={stock}
              onChange={(quantity) => void setQuantity(line.item.productId, line.item.variantId, quantity)}
              label={t.cart.quantityFor(name)}
            />
            <div className="text-right">
              <p className={cn('font-display text-xl font-bold leading-none tabular', line.price?.discounted ? 'text-accent-ink' : 'text-ink-50')}>
                {formatPrice(line.lineTotal)}
              </p>
              {line.price?.discounted && (
                <p className="mt-1 text-sm text-ink-400 line-through tabular">{formatPrice(line.normalLineTotal)}</p>
              )}
            </div>
          </div>
        ) : (
          <p className="mt-3 flex items-start gap-2 text-sm text-warning">
            <AlertIcon size={16} className="mt-0.5 shrink-0" />
            {t.cart.unavailableHint}
          </p>
        )}
        {line.available && line.item.quantity > stock && (
          <p className="mt-2 text-sm text-warning">{t.cart.onlyLeft(stock)}</p>
        )}
      </div>
    </li>
  );
}
