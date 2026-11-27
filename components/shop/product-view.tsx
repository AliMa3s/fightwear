'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ProductImage } from '@/components/product-image';
import { Price } from '@/components/price';
import { useAuth } from '@/components/providers/auth-provider';
import { useCart } from '@/components/providers/cart-provider';
import { Button, ButtonLink } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { ChevronDownIcon, ReturnIcon, RulerIcon, SearchIcon, StoreIcon, TagIcon } from '@/components/ui/icons';
import { AccentLine, EmptyState, Skeleton } from '@/components/ui/misc';
import { QuantityStepper } from '@/components/ui/quantity';
import { siteConfig } from '@/config/site';
import { seedCatalog } from '@/data/seed';
import { totalStock } from '@/lib/catalog';
import { formatPrice } from '@/lib/format';
import { useDocumentTitle } from '@/lib/hooks/use-document-title';
import { useProduct, useProducts } from '@/lib/hooks/use-data';
import { t } from '@/lib/i18n';
import { getPrice } from '@/lib/pricing';
import { routes } from '@/lib/routes';
import type { Product } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Gallery } from './gallery';
import { ProductCard, ProductGrid } from './product-card';
import { SizeGuideDialog } from './size-guide';

/** /product/?id=… — used for products added in the admin (no pre-rendered page). */
export function ProductQueryView() {
  const id = useSearchParams().get('id');
  return <ProductView id={id} />;
}

/**
 * Product page. `initialProduct` (seed data) lets the static build render the full page;
 * the product stored in this browser takes over as soon as it is loaded.
 */
export function ProductView({ id, initialProduct = null }: { id: string | null; initialProduct?: Product | null }) {
  const { product, loading } = useProduct(id, { placeholder: initialProduct });
  useDocumentTitle(product?.name);

  if (loading) return <ProductSkeleton />;
  if (!product) {
    return (
      <div className="wrap">
        <EmptyState
          icon={<SearchIcon />}
          title={t.product.notFoundTitle}
          text={t.product.notFoundText}
          action={<ButtonLink href={routes.shop()}>{t.product.backToShop}</ButtonLink>}
        />
      </div>
    );
  }
  return <ProductDetail key={product.id} product={product} />;
}

function StockIndicator({ stock, selected }: { stock: number; selected: boolean }) {
  const tone = stock === 0 ? 'bg-danger' : stock <= 5 ? 'bg-warning' : 'bg-success';
  const text =
    stock === 0 ? t.product.soldOut : selected && stock <= 5 ? t.product.stockLeft(stock) : t.product.inStock;
  return (
    <p className="flex items-center gap-2 text-[15px] font-medium text-ink-200" aria-live="polite">
      <span className="relative flex size-2.5">
        {stock > 0 && (
          <span className={cn('absolute inline-flex size-full animate-ping rounded-full opacity-60 motion-reduce:animate-none', tone)} />
        )}
        <span className={cn('relative inline-flex size-2.5 rounded-full', tone)} />
      </span>
      {text}
    </p>
  );
}

function ProductDetail({ product }: { product: Product }) {
  const { user } = useAuth();
  const { add, items, openCart } = useCart();
  const toast = useToast();
  const { products } = useProducts({ placeholder: seedCatalog() });

  const hasVariants = product.variantKind !== 'geen';
  const [selectedId, setSelectedId] = useState<string | null>(() => (product.variants.length === 1 ? product.variants[0].id : null));
  const [quantity, setQuantity] = useState(1);
  const [sizeError, setSizeError] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [adding, setAdding] = useState(false);
  const [mainButtonVisible, setMainButtonVisible] = useState(true);
  const pickerRef = useRef<HTMLDivElement>(null);
  const mainButtonRef = useRef<HTMLDivElement>(null);

  const price = getPrice(product, user?.customerType);
  const variant = product.variants.find((v) => v.id === selectedId) ?? null;
  const total = totalStock(product);
  const inCart = variant ? (items.find((i) => i.productId === product.id && i.variantId === variant.id)?.quantity ?? 0) : 0;
  const available = variant ? Math.max(0, variant.stock - inCart) : total;
  const soldOut = variant ? variant.stock === 0 : total === 0;
  const maxReached = !!variant && variant.stock > 0 && available === 0;
  const qty = Math.max(1, Math.min(quantity, Math.max(1, available)));
  const kindLabel = product.variantKind === 'gewicht' ? t.product.weight : t.product.size;
  const showMemberTeaser = !!product.discount && (!user || user.customerType === 'klant');
  const hasSizeGuide = hasVariants && product.category !== 'accessoires';

  const related = useMemo(
    () => products.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 4),
    [products, product.category, product.id],
  );

  useEffect(() => {
    const target = mainButtonRef.current;
    if (!target || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver(([entry]) => setMainButtonVisible(entry.isIntersecting), {
      rootMargin: '0px 0px -40px 0px',
    });
    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  const handleAdd = async () => {
    if (!variant) {
      setSizeError(true);
      pickerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    if (available <= 0) return;
    setAdding(true);
    const added = await add({ productId: product.id, variantId: variant.id, quantity: qty }, variant.stock);
    setAdding(false);
    setQuantity(1);
    if (added > 0) {
      toast({
        title: t.product.addedToast,
        description: `${product.name}${hasVariants ? ` · ${variant.label}` : ''} · ${added}×`,
        media: (
          <ProductImage image={product.images[0]} sizes="48px" className="size-12 shrink-0 rounded-lg bg-ink-800 object-cover" />
        ),
        action: { label: t.product.viewCart, onClick: openCart },
      });
    }
  };

  const buttonLabel = soldOut ? t.product.soldOut : adding ? t.product.adding : t.product.addToCart;

  return (
    <div className="pb-28 lg:pb-0">
      <div className="wrap pt-4 sm:pt-8">
        <nav aria-label={t.product.breadcrumb} className="text-sm text-ink-400">
          <ol className="flex flex-wrap items-center gap-1.5">
            <li>
              <Link href={routes.shop()} className="hover:text-ink-100">
                {t.nav.shop}
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href={routes.shop({ categorie: product.category })} className="hover:text-ink-100">
                {t.categories[product.category].label}
              </Link>
            </li>
            <li aria-hidden="true" className="hidden sm:block">
              /
            </li>
            <li aria-current="page" className="hidden max-w-[16rem] truncate text-ink-200 sm:block">
              {product.name}
            </li>
          </ol>
        </nav>

        <div className="mt-4 grid grid-cols-1 gap-8 sm:mt-6 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
          <Gallery images={product.images} badge={product.badge} name={product.name} />

          <div className="animate-fade-up [animation-delay:80ms] lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
            <p className="eyebrow text-ink-400">{t.categories[product.category].label}</p>
            <h1 className="heading mt-2 text-[clamp(2rem,9.2vw,2.75rem)] text-ink-50 sm:text-[clamp(2.75rem,7vw,3.75rem)] lg:text-[clamp(2.5rem,3.6vw,3.5rem)]">
              {product.name}
            </h1>

            <div className="mt-5 flex flex-wrap items-end gap-x-3 gap-y-2">
              <Price info={price} size="lg" />
              <span className="pb-1 text-sm text-ink-400">{t.common.inclVat}</span>
            </div>

            {showMemberTeaser && (
              <p className="mt-4 flex items-start gap-2.5 rounded-xl border border-accent-line bg-accent-soft px-4 py-3 text-sm text-ink-200">
                <TagIcon size={18} className="mt-0.5 shrink-0 text-accent-ink" />
                <span>
                  {t.prices.memberTeaser}{' '}
                  {!user && (
                    <Link href={routes.login(routes.product(product.id))} className="font-semibold text-accent-ink underline-offset-4 hover:underline">
                      {t.auth.toLogin}
                    </Link>
                  )}
                </span>
              </p>
            )}

            {hasVariants && (
              <div ref={pickerRef} className="mt-8 scroll-mt-32">
                <div className="mb-3 flex items-center justify-between gap-4">
                  <p id="variant-label" className="text-[15px] font-semibold text-ink-50">
                    {kindLabel}
                    {variant && <span className="font-normal text-ink-300">: {variant.label}</span>}
                  </p>
                  {hasSizeGuide && (
                    <button
                      type="button"
                      onClick={() => setGuideOpen(true)}
                      className="-mr-2 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2 text-sm font-medium text-ink-300 underline decoration-ink-600 underline-offset-4 hover:text-ink-50"
                    >
                      <RulerIcon size={18} />
                      {t.product.sizeGuide}
                    </button>
                  )}
                </div>
                <div role="radiogroup" aria-labelledby="variant-label" className="grid grid-cols-4 gap-2 sm:grid-cols-5">
                  {product.variants.map((v) => {
                    const checked = v.id === selectedId;
                    const out = v.stock === 0;
                    return (
                      <button
                        key={v.id}
                        type="button"
                        role="radio"
                        aria-checked={checked}
                        aria-label={out ? t.product.variantSoldOut(v.label) : v.label}
                        disabled={out}
                        onClick={() => {
                          setSelectedId(v.id);
                          setSizeError(false);
                          setQuantity(1);
                        }}
                        className={cn(
                          'relative flex h-12 items-center justify-center overflow-hidden rounded-lg border text-[15px] font-semibold transition-[border-color,background-color,color] duration-150',
                          checked
                            ? 'border-accent bg-accent text-accent-fg'
                            : out
                              ? 'cursor-not-allowed border-ink-800 bg-ink-925 text-ink-600'
                              : 'border-ink-700 bg-ink-900 text-ink-100 hover:border-ink-400',
                        )}
                      >
                        {v.label}
                        {out && (
                          <span
                            aria-hidden="true"
                            className="absolute inset-0 bg-[linear-gradient(to_top_right,transparent_calc(50%-0.5px),var(--ink-700)_50%,transparent_calc(50%+0.5px))]"
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
                {sizeError && (
                  <p role="alert" className="mt-3 text-sm font-medium text-danger">
                    {t.product.chooseFirst}
                  </p>
                )}
              </div>
            )}

            <div className="mt-6">
              <StockIndicator stock={variant ? variant.stock : total} selected={!!variant} />
              {maxReached && <p className="mt-2 text-sm text-warning">{t.product.maxInCart(inCart)}</p>}
            </div>

            <div ref={mainButtonRef} className="mt-6 flex gap-3">
              <QuantityStepper
                value={qty}
                onChange={setQuantity}
                max={Math.max(1, available)}
                label={t.product.quantity}
                className={cn('shrink-0', soldOut && 'pointer-events-none opacity-40')}
              />
              <Button size="lg" block onClick={handleAdd} disabled={soldOut || maxReached} loading={adding}>
                {buttonLabel}
              </Button>
            </div>

            <div className="mt-8 divide-y divide-ink-800 border-y border-ink-800">
              <Accordion title={t.product.description} defaultOpen>
                {product.description.split('\n').filter(Boolean).map((paragraph, index) => (
                  <p key={index} className="mb-3 last:mb-0">
                    {paragraph}
                  </p>
                ))}
              </Accordion>
              <Accordion title={t.product.deliveryTitle} icon={<StoreIcon size={18} />}>
                {t.product.deliveryText(
                  siteConfig.club.pickupAddress,
                  formatPrice(siteConfig.shipping.flatRate),
                  siteConfig.shipping.deliveryTime,
                )}
              </Accordion>
              <Accordion title={t.product.returnsTitle} icon={<ReturnIcon size={18} />}>
                {t.product.returnsText}
              </Accordion>
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-20 sm:mt-28">
            <div className="reveal-left mb-6 sm:mb-8">
              <h2 className="heading text-4xl text-ink-50 sm:text-5xl">{t.product.related}</h2>
              <AccentLine className="mt-3" />
            </div>
            <ProductGrid>
              {related.map((p) => (
                <ProductCard key={p.id} product={p} customerType={user?.customerType ?? null} />
              ))}
            </ProductGrid>
          </section>
        )}
      </div>

      {/* Sticky add-to-cart (mobile) */}
      <div
        className={cn(
          'fixed inset-x-0 bottom-0 z-30 border-t border-ink-800 bg-ink-950/92 px-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl transition-transform duration-300 ease-[var(--ease-out-expo)] lg:hidden',
          mainButtonVisible ? 'translate-y-full' : 'translate-y-0',
        )}
        aria-hidden={mainButtonVisible}
        inert={mainButtonVisible}
      >
        <div className="flex items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm text-ink-300">
              {product.name}
              {variant && hasVariants ? ` · ${variant.label}` : ''}
            </p>
            <p className={cn('font-display text-xl font-bold leading-tight tabular', price.discounted ? 'text-accent-ink' : 'text-ink-50')}>
              {formatPrice(price.price)}
            </p>
          </div>
          <Button onClick={handleAdd} disabled={soldOut || maxReached} loading={adding} className="shrink-0">
            {!variant && hasVariants && !soldOut ? (product.variantKind === 'gewicht' ? t.product.chooseWeight : t.product.chooseSize) : buttonLabel}
          </Button>
        </div>
      </div>

      <SizeGuideDialog open={guideOpen} onClose={() => setGuideOpen(false)} category={product.category} />
    </div>
  );
}

function Accordion({
  title,
  icon,
  defaultOpen,
  children,
}: {
  title: string;
  icon?: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}) {
  return (
    <details className="group" open={defaultOpen}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-3 py-3 text-[15px] font-semibold text-ink-50">
        {icon && <span className="text-ink-400">{icon}</span>}
        <span className="flex-1">{title}</span>
        <ChevronDownIcon size={20} className="text-ink-400 transition-transform duration-300 group-open:rotate-180" />
      </summary>
      <div className="pb-5 text-[15px] leading-relaxed text-ink-300">{children}</div>
    </details>
  );
}

export function ProductSkeleton() {
  return (
    <div className="wrap pt-4 sm:pt-8" aria-hidden="true">
      <Skeleton className="h-4 w-48" />
      <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
        <Skeleton className="-mx-4 aspect-square rounded-none sm:mx-0 sm:rounded-2xl" />
        <div>
          <Skeleton className="h-3 w-24" />
          <Skeleton className="mt-4 h-12 w-4/5" />
          <Skeleton className="mt-3 h-12 w-3/5" />
          <Skeleton className="mt-6 h-9 w-32" />
          <div className="mt-8 grid grid-cols-4 gap-2 sm:grid-cols-5">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-12 rounded-lg" />
            ))}
          </div>
          <Skeleton className="mt-8 h-14 w-full rounded-md" />
        </div>
      </div>
    </div>
  );
}
