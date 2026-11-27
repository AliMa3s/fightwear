import { ProductImage } from '@/components/product-image';
import { PriceLabel } from '@/components/price';
import { formatPrice } from '@/lib/format';
import { t } from '@/lib/i18n';
import type { Order } from '@/lib/types';
import { cn } from '@/lib/utils';

/** Items and totals of a placed order (used by customer and admin views). */
export function OrderLines({ order, className }: { order: Order; className?: string }) {
  return (
    <div className={className}>
      <ul className="divide-y divide-ink-800">
        {order.lines.map((line) => (
          <li key={`${line.productId}:${line.variantId}`} className="flex items-center gap-4 py-4 first:pt-0">
            <div className="relative shrink-0">
              <ProductImage image={line.image} sizes="64px" className="size-16 rounded-lg bg-ink-800 object-cover" />
              <span className="absolute -right-1.5 -top-1.5 flex size-6 items-center justify-center rounded-full bg-ink-600 text-xs font-bold text-ink-50 ring-2 ring-ink-900">
                {line.quantity}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-ink-50">{line.name}</p>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-ink-400">
                {line.variantLabel && <span>{line.variantLabel}</span>}
                <span>
                  {line.quantity} × {formatPrice(line.unitPrice)}
                </span>
                {line.priceLabel && <PriceLabel label={line.priceLabel} />}
              </div>
            </div>
            <p className={cn('font-semibold tabular', line.priceLabel ? 'text-accent-ink' : 'text-ink-50')}>
              {formatPrice(line.unitPrice * line.quantity)}
            </p>
          </li>
        ))}
      </ul>
      <dl className="mt-2 flex flex-col gap-2 border-t border-ink-800 pt-4 text-[15px]">
        <div className="flex justify-between">
          <dt className="text-ink-300">{t.order.subtotal}</dt>
          <dd className="tabular text-ink-100">{formatPrice(order.subtotal)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-300">{t.order.shippingCost}</dt>
          <dd className="tabular text-ink-100">{order.shippingCost ? formatPrice(order.shippingCost) : t.checkout.free}</dd>
        </div>
        <div className="mt-1 flex items-baseline justify-between border-t border-ink-800 pt-3">
          <dt className="font-semibold text-ink-50">{t.order.total}</dt>
          <dd className="font-display text-2xl font-bold text-ink-50 tabular">{formatPrice(order.total)}</dd>
        </div>
        <p className="text-right text-sm text-ink-400">{t.checkout.vatIncluded(formatPrice(order.vatAmount))}</p>
      </dl>
    </div>
  );
}
