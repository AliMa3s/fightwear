import Link from 'next/link';
import { ProductImage } from '@/components/product-image';
import { Price } from '@/components/price';
import { ProductBadge, Skeleton } from '@/components/ui/misc';
import { LOW_STOCK_THRESHOLD, totalStock } from '@/lib/catalog';
import { t } from '@/lib/i18n';
import { getPrice } from '@/lib/pricing';
import { routes } from '@/lib/routes';
import type { CustomerType, Product } from '@/lib/types';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
  customerType: CustomerType | null;
  priority?: boolean;
  sizes?: string;
  className?: string;
  onNavigate?: () => void;
  /** -1 for decorative copies (e.g. the repeated cards of an endless row): not reachable with Tab. */
  linkTabIndex?: number;
}

export function ProductCard({ product, customerType, priority, sizes, className, onNavigate, linkTabIndex }: ProductCardProps) {
  const price = getPrice(product, customerType);
  const stock = totalStock(product);
  const soldOut = stock === 0;
  const lowStock = !soldOut && stock <= LOW_STOCK_THRESHOLD;
  const [first, second] = product.images;

  return (
    <article className={cn('group relative', className)}>
      <Link
        href={routes.product(product.id)}
        onClick={onNavigate}
        tabIndex={linkTabIndex}
        className="block rounded-xl focus-visible:outline-offset-4"
      >
        <div className="relative aspect-square overflow-hidden rounded-xl bg-ink-900 ring-1 ring-inset ring-ink-50/[0.04]">
          <ProductImage
            image={first}
            priority={priority}
            sizes={sizes}
            className={cn(
              'size-full object-cover transition-[transform,opacity] duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]',
              soldOut && 'opacity-50 grayscale',
              second && 'group-hover:opacity-0',
            )}
          />
          {second && (
            <ProductImage
              image={second}
              sizes={sizes}
              className="absolute inset-0 size-full object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
          <div className="absolute left-3 top-3 flex flex-col items-start gap-1.5">
            {product.badge && <ProductBadge badge={product.badge} />}
          </div>
          {soldOut && (
            <span className="absolute bottom-3 left-3 rounded-full bg-ink-950/85 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-ink-200 backdrop-blur">
              {t.shop.soldOut}
            </span>
          )}
        </div>
        <div className="mt-3 flex flex-col gap-1.5 px-0.5">
          <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-ink-400">{t.categories[product.category].label}</p>
          <h3 className="line-clamp-2 hyphens-auto break-words text-[15px] font-medium leading-snug text-ink-50 transition-colors group-hover:text-ink-50 sm:text-base">
            {product.name}
          </h3>
          <Price info={price} size="sm" className="mt-0.5" />
          {lowStock && <p className="text-[13px] font-medium text-warning">{t.shop.fewLeft}</p>}
        </div>
      </Link>
    </article>
  );
}

export function ProductCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={className} aria-hidden="true">
      <Skeleton className="aspect-square w-full rounded-xl" />
      <Skeleton className="mt-4 h-3 w-1/3" />
      <Skeleton className="mt-2.5 h-4 w-4/5" />
      <Skeleton className="mt-2.5 h-5 w-1/4" />
    </div>
  );
}

export function ProductGrid({
  children,
  className,
  withSidebar = false,
  reveal = 'fade',
}: {
  children: React.ReactNode;
  className?: string;
  /** Next to the filter sidebar: 3 columns on laptops, 4 on wide screens. */
  withSidebar?: boolean;
  /** How the cards arrive while scrolling: fade up (default) or tilt up in 3D. */
  reveal?: 'fade' | 'tilt';
}) {
  return (
    // stagger: cards arrive one after the other as they scroll into view.
    <div
      className={cn(
        'stagger grid grid-cols-2 gap-x-3 gap-y-9 sm:grid-cols-3 sm:gap-x-5 lg:gap-x-6',
        reveal === 'tilt' && 'stagger-tilt',
        withSidebar ? 'xl:grid-cols-4' : 'lg:grid-cols-4',
        className,
      )}
    >
      {children}
    </div>
  );
}
