'use client';

import Link from 'next/link';
import { useMemo, useRef, type ReactNode } from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { ProductCard, ProductCardSkeleton, ProductGrid } from '@/components/shop/product-card';
import { ArrowLeftIcon, ArrowRightIcon } from '@/components/ui/icons';
import { SectionHeading } from '@/components/ui/misc';
import { seedCatalog } from '@/data/seed';
import { holdRail, useAutoRail } from '@/lib/hooks/use-auto-rail';
import { useProducts } from '@/lib/hooks/use-data';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';

function SeeAll({ href }: { href: string }) {
  return (
    <Link
      href={href}
      className="group inline-flex min-h-11 items-center gap-1.5 font-display text-[17px] font-bold uppercase tracking-[0.06em] text-ink-100 hover:text-accent-ink"
    >
      {t.home.seeAll}
      <ArrowRightIcon size={18} className="transition-transform group-hover:translate-x-0.5" />
    </Link>
  );
}

function RailButton({ label, onClick, children }: { label: string; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className="hidden size-10 items-center justify-center rounded-full border border-ink-700 text-ink-100 transition-colors hover:border-ink-500 hover:bg-ink-50/[0.06] sm:inline-flex"
    >
      {children}
    </button>
  );
}

const RAIL_ITEM = 'w-[64vw] shrink-0 sm:w-[36vw] lg:w-[23vw] xl:w-[18.5rem]';
/** The row shows its products three times in a row, so the endless glide never runs out. */
const RAIL_COPIES = [0, 1, 2];

/** "Nieuw binnen": an endless row that glides slowly to the left (pauses on hover, swipe or arrows). */
export function NewArrivals() {
  const { products, loading } = useProducts({ placeholder: seedCatalog() });
  const { user } = useAuth();
  const railRef = useRef<HTMLUListElement>(null);
  const items = useMemo(
    () =>
      [...products]
        .sort((a, b) => Number(b.badge === 'nieuw') - Number(a.badge === 'nieuw') || b.createdAt.localeCompare(a.createdAt))
        .slice(0, 8),
    [products],
  );
  useAutoRail(railRef, items.length, !loading);

  const nudge = (direction: 1 | -1) => {
    const rail = railRef.current;
    if (!rail) return;
    holdRail(rail);
    const item = rail.firstElementChild as HTMLElement | null;
    const gap = parseFloat(getComputedStyle(rail).columnGap) || 0;
    rail.scrollBy({ left: direction * (item ? item.offsetWidth + gap : rail.clientWidth * 0.8), behavior: 'smooth' });
  };

  return (
    <section className="pt-16 sm:pt-24">
      <div className="wrap">
        <SectionHeading
          title={t.home.newTitle}
          text={t.home.newText}
          action={
            <div className="flex items-center gap-1.5">
              <RailButton label={t.home.railPrev} onClick={() => nudge(-1)}>
                <ArrowLeftIcon size={18} />
              </RailButton>
              <RailButton label={t.home.railNext} onClick={() => nudge(1)}>
                <ArrowRightIcon size={18} />
              </RailButton>
              <span className="sm:ml-2">
                <SeeAll href={routes.shop()} />
              </span>
            </div>
          }
        />
      </div>
      {/* The first card lines up with the page content; the row runs to the screen edges and fades out there. */}
      <ul
        ref={railRef}
        className="reveal-right no-scrollbar flex gap-3 overflow-x-auto px-4 pb-2 [mask-image:linear-gradient(to_right,transparent,black_1rem,black_calc(100%_-_1rem),transparent)] sm:gap-5 sm:px-6 lg:px-[max(1.5rem,calc((100vw_-_82rem)/2_+_1.5rem))] lg:[mask-image:linear-gradient(to_right,transparent,black_4rem,black_calc(100%_-_4rem),transparent)]"
      >
        {loading
          ? [0, 1, 2, 3].map((i) => (
              <li key={i} className={RAIL_ITEM}>
                <ProductCardSkeleton />
              </li>
            ))
          : RAIL_COPIES.flatMap((copy) =>
              items.map((product) => (
                // Only the first copy is read out and reachable with Tab; the others are visual repeats.
                <li key={`${copy}-${product.id}`} aria-hidden={copy > 0 ? true : undefined} className={RAIL_ITEM}>
                  <ProductCard
                    product={product}
                    customerType={user?.customerType ?? null}
                    sizes="(min-width: 1280px) 296px, (min-width: 1024px) 23vw, (min-width: 640px) 36vw, 64vw"
                    linkTabIndex={copy > 0 ? -1 : undefined}
                  />
                </li>
              )),
            )}
      </ul>
    </section>
  );
}

/** "Bestsellers": a grid whose cards tilt up into place while scrolling. */
export function FeaturedProducts() {
  const { products, loading } = useProducts({ placeholder: seedCatalog() });
  const { user } = useAuth();
  const items = useMemo(() => products.filter((p) => p.badge !== 'nieuw').slice(0, 4), [products]);

  return (
    <section className="wrap pt-16 sm:pt-24">
      <SectionHeading title={t.home.featuredTitle} action={<SeeAll href={routes.shop()} />} />
      <ProductGrid reveal="tilt">
        {loading
          ? [0, 1, 2, 3].map((i) => <ProductCardSkeleton key={i} />)
          : items.map((product) => <ProductCard key={product.id} product={product} customerType={user?.customerType ?? null} />)}
      </ProductGrid>
    </section>
  );
}

