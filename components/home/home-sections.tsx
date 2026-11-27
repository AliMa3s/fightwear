'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { ProductCard, ProductCardSkeleton, ProductGrid } from '@/components/shop/product-card';
import { ButtonLink } from '@/components/ui/button';
import { ArrowRightIcon, CheckIcon } from '@/components/ui/icons';
import { SectionHeading } from '@/components/ui/misc';
import { seedCatalog } from '@/data/seed';
import { formatPrice } from '@/lib/format';
import { useProducts } from '@/lib/hooks/use-data';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import { asset, cn } from '@/lib/utils';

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

export function NewArrivals() {
  const { products, loading } = useProducts({ placeholder: seedCatalog() });
  const { user } = useAuth();
  const items = useMemo(
    () =>
      [...products]
        .sort((a, b) => Number(b.badge === 'nieuw') - Number(a.badge === 'nieuw') || b.createdAt.localeCompare(a.createdAt))
        .slice(0, 8),
    [products],
  );

  return (
    <section className="pt-16 sm:pt-24">
      <div className="wrap">
        <SectionHeading title={t.home.newTitle} text={t.home.newText} action={<SeeAll href={routes.shop()} />} />
      </div>
      <div className="wrap">
        <ul className="reveal no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto scroll-px-4 px-4 pb-2 sm:-mx-6 sm:scroll-px-6 sm:gap-5 sm:px-6 lg:mx-0 lg:grid lg:grid-cols-4 lg:gap-6 lg:overflow-visible lg:px-0">
          {loading
            ? [0, 1, 2, 3].map((i) => (
                <li key={i} className={cn('w-[68%] shrink-0 snap-start sm:w-[40%] lg:w-auto', i >= 4 && 'lg:hidden')}>
                  <ProductCardSkeleton />
                </li>
              ))
            : items.map((product, index) => (
                <li key={product.id} className={cn('w-[68%] shrink-0 snap-start sm:w-[40%] lg:w-auto', index >= 4 && 'lg:hidden')}>
                  <ProductCard
                    product={product}
                    customerType={user?.customerType ?? null}
                    sizes="(min-width: 1024px) 22vw, (min-width: 640px) 40vw, 60vw"
                  />
                </li>
              ))}
        </ul>
      </div>
    </section>
  );
}

export function FeaturedProducts() {
  const { products, loading } = useProducts({ placeholder: seedCatalog() });
  const { user } = useAuth();
  const items = useMemo(() => products.filter((p) => p.badge !== 'nieuw').slice(0, 4), [products]);

  return (
    <section className="wrap pt-16 sm:pt-24">
      <SectionHeading title={t.home.featuredTitle} action={<SeeAll href={routes.shop()} />} />
      <ProductGrid>
        {loading
          ? [0, 1, 2, 3].map((i) => <ProductCardSkeleton key={i} />)
          : items.map((product) => <ProductCard key={product.id} product={product} customerType={user?.customerType ?? null} />)}
      </ProductGrid>
    </section>
  );
}

export function MemberBlock() {
  const { user, ready } = useAuth();
  const { products } = useProducts({ placeholder: seedCatalog() });
  const sample = products.find((p) => p.id === 'club-hoodie' && p.discount) ?? products.find((p) => p.discount);
  const isMember = !!user && user.customerType !== 'klant';

  return (
    <section className="reveal wrap pt-16 sm:pt-24">
      {/* overflow-clip (not hidden) keeps the page as the scroll timeline for the photo drift. */}
      <div data-theme="dark" className="shine relative isolate grid grid-cols-1 overflow-clip rounded-2xl bg-accent text-accent-fg md:grid-cols-[1.1fr_1fr]">
        <div aria-hidden="true" className="absolute -left-24 -top-24 -z-10 size-72 rounded-full bg-ink-50/15 blur-3xl" />
        <div className="relative z-10 flex flex-col justify-center px-6 py-10 sm:px-10 sm:py-14 lg:px-14">
          <h2 className="heading text-[clamp(2.75rem,9vw,4.75rem)] leading-[0.86]">{t.home.memberTitle}</h2>
          <p className="mt-5 max-w-md text-base font-medium leading-relaxed text-accent-fg/80 sm:text-[17px]">
            {isMember ? t.home.memberStatus(t.customerTypes[user.customerType]) : t.home.memberText}
          </p>
          <ul className="mt-5 flex flex-col gap-2 text-[15px] font-semibold">
            {t.home.memberPoints.map((item) => (
              <li key={item} className="flex items-center gap-2">
                <CheckIcon size={18} strokeWidth={2.6} />
                {item}
              </li>
            ))}
          </ul>
          <div className="mt-8">
            {ready && (user ? (
              <ButtonLink href={routes.shop()} variant="dark" size="lg">
                {t.home.memberCtaLoggedIn}
                <ArrowRightIcon size={20} />
              </ButtonLink>
            ) : (
              <ButtonLink href={routes.register()} variant="dark" size="lg">
                {t.home.memberCta}
                <ArrowRightIcon size={20} />
              </ButtonLink>
            ))}
          </div>
        </div>
        <div className="relative min-h-[20rem] overflow-clip md:min-h-full">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={asset('/images/hero/hero-promo.webp')}
            alt=""
            width={1600}
            height={900}
            loading="lazy"
            decoding="async"
            className="drift-img absolute inset-0 size-full object-cover"
          />
          <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent md:bg-gradient-to-r md:from-accent md:via-transparent" />
          {sample?.discount && (
            <div className="absolute bottom-5 left-5 right-5 rounded-xl border border-ink-50/10 bg-ink-950/85 p-4 text-ink-100 shadow-2xl backdrop-blur-md sm:left-auto sm:w-72">
              <p className="text-sm text-ink-400">{sample.name}</p>
              <div className="mt-1 flex items-baseline gap-2">
                <span className="font-display text-3xl font-bold text-accent-ink tabular">{formatPrice(sample.discount.memberPrice)}</span>
                <span className="text-ink-400 line-through tabular">{formatPrice(sample.price)}</span>
              </div>
              <span className="mt-2 inline-flex h-6 items-center rounded-full bg-accent-soft px-2.5 text-[12px] font-semibold text-accent-ink ring-1 ring-inset ring-accent-line">
                {t.prices.memberPrice}
              </span>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
