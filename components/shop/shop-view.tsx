'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { Button } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { Switch } from '@/components/ui/field';
import { CloseIcon, SearchIcon, SlidersIcon, SortIcon } from '@/components/ui/icons';
import { EmptyState, Skeleton } from '@/components/ui/misc';
import { seedCatalog } from '@/data/seed';
import { CATEGORY_IDS, isCategoryId, sizeRank, totalStock } from '@/lib/catalog';
import { useDocumentTitle } from '@/lib/hooks/use-document-title';
import { useProducts } from '@/lib/hooks/use-data';
import { t } from '@/lib/i18n';
import { sortPrice } from '@/lib/pricing';
import { routes } from '@/lib/routes';
import type { CategoryId, CustomerType, Product } from '@/lib/types';
import { SHOP_SEARCH_EVENT, searchProducts } from '@/lib/search';
import { cn } from '@/lib/utils';
import { ProductCard, ProductCardSkeleton, ProductGrid } from './product-card';

type SortKey = keyof typeof t.shop.sortOptions;
const SORT_KEYS = Object.keys(t.shop.sortOptions) as SortKey[];

function sortProducts(products: Product[], sort: SortKey, customerType: CustomerType | null) {
  const list = [...products];
  switch (sort) {
    case 'nieuw':
      return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    case 'prijs-laag':
      return list.sort((a, b) => sortPrice(a, customerType) - sortPrice(b, customerType));
    case 'prijs-hoog':
      return list.sort((a, b) => sortPrice(b, customerType) - sortPrice(a, customerType));
    default:
      return list.sort((a, b) => a.sortOrder - b.sortOrder);
  }
}

/** Update the query string without a navigation (Next keeps useSearchParams in sync). */
function updateParams(patch: Record<string, string | null>) {
  const params = new URLSearchParams(window.location.search);
  for (const [key, value] of Object.entries(patch)) {
    if (value) params.set(key, value);
    else params.delete(key);
  }
  const query = params.toString();
  window.history.replaceState(null, '', query ? `?${query}` : window.location.pathname);
}

interface ParamReader {
  get(name: string): string | null;
}

const NO_PARAMS: ParamReader = { get: () => null };

/** The shop with filters from the URL (client-side). */
export function ShopView() {
  const searchParams = useSearchParams();
  return <ShopBody searchParams={searchParams} />;
}

/**
 * Same page without URL filters: used as the static pre-render (Suspense fallback),
 * so the first paint already shows the catalog instead of a spinner.
 */
export function ShopViewFallback() {
  return <ShopBody searchParams={NO_PARAMS} />;
}

function ShopBody({ searchParams }: { searchParams: ParamReader }) {
  const categoryParam = searchParams.get('categorie');
  const category: CategoryId | null = isCategoryId(categoryParam) ? categoryParam : null;
  const sizeParam = searchParams.get('maat') ?? '';
  const selectedSizes = useMemo(() => sizeParam.split(',').filter(Boolean), [sizeParam]);
  const sortParam = searchParams.get('sort') as SortKey | null;
  const sort: SortKey = sortParam && SORT_KEYS.includes(sortParam) ? sortParam : 'aanbevolen';
  const inStockOnly = searchParams.get('voorraad') === '1';

  const [query, setQuery] = useState(() => searchParams.get('q') ?? '');
  const [filtersOpen, setFiltersOpen] = useState(false);

  useEffect(() => {
    const onSearch = (event: Event) => setQuery((event as CustomEvent<string>).detail ?? '');
    window.addEventListener(SHOP_SEARCH_EVENT, onSearch);
    return () => window.removeEventListener(SHOP_SEARCH_EVENT, onSearch);
  }, []);

  const { products, loading } = useProducts({ placeholder: seedCatalog() });
  const { user } = useAuth();
  const customerType = user?.customerType ?? null;

  const searched = useMemo(() => searchProducts(products, query), [products, query]);
  const categoryCounts = useMemo(() => {
    const counts = new Map<CategoryId, number>();
    searched.forEach((p) => counts.set(p.category, (counts.get(p.category) ?? 0) + 1));
    return counts;
  }, [searched]);
  const inCategory = useMemo(
    () => (category ? searched.filter((p) => p.category === category) : searched),
    [searched, category],
  );
  const availableSizes = useMemo(() => {
    const labels = new Set<string>();
    inCategory.forEach((p) => {
      if (p.variantKind !== 'geen') p.variants.forEach((v) => labels.add(v.label));
    });
    return [...labels].sort((a, b) => sizeRank(a) - sizeRank(b));
  }, [inCategory]);
  const results = useMemo(() => {
    const filtered = inCategory.filter(
      (p) =>
        (!inStockOnly || totalStock(p) > 0) &&
        (selectedSizes.length === 0 || p.variants.some((v) => selectedSizes.includes(v.label) && v.stock > 0)),
    );
    return sortProducts(filtered, sort, customerType);
  }, [inCategory, inStockOnly, selectedSizes, sort, customerType]);

  const activeFilterCount = (category ? 1 : 0) + selectedSizes.length + (inStockOnly ? 1 : 0);
  const title = category ? t.categories[category].label : t.shop.allTitle;
  useDocumentTitle(title);

  const setCategory = (value: CategoryId | null) => updateParams({ categorie: value, maat: null });
  const toggleSize = (label: string) => {
    const next = selectedSizes.includes(label) ? selectedSizes.filter((s) => s !== label) : [...selectedSizes, label];
    updateParams({ maat: next.length ? next.join(',') : null });
  };
  const setSort = (value: SortKey) => updateParams({ sort: value === 'aanbevolen' ? null : value });
  const setInStock = (value: boolean) => updateParams({ voorraad: value ? '1' : null });
  const changeQuery = (value: string) => {
    setQuery(value);
    updateParams({ q: value.trim() || null });
  };
  const clearAll = () => {
    setQuery('');
    updateParams({ categorie: null, maat: null, voorraad: null, q: null });
  };

  const filterPanelProps = {
    category,
    categoryCounts,
    total: searched.length,
    onCategory: setCategory,
    sizes: availableSizes,
    selectedSizes,
    onToggleSize: toggleSize,
    inStockOnly,
    onInStock: setInStock,
  };

  return (
    <div className="wrap pt-6 sm:pt-10">
      <nav aria-label={t.product.breadcrumb} className="text-sm text-ink-400">
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <Link href={routes.home} className="hover:text-ink-100">
              {t.nav.home}
            </Link>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            {category ? (
              <button type="button" onClick={() => setCategory(null)} className="hover:text-ink-100">
                {t.nav.shop}
              </button>
            ) : (
              <span aria-current="page" className="text-ink-200">
                {t.nav.shop}
              </span>
            )}
          </li>
          {category && (
            <>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-ink-200">
                {t.categories[category].label}
              </li>
            </>
          )}
        </ol>
      </nav>

      <header className="mt-4 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
        <div>
          <h1 className="heading text-[3.25rem] text-ink-50 sm:text-7xl">{title}</h1>
          {category && <p className="mt-2 text-[15px] text-ink-400">{t.categories[category].blurb}</p>}
        </div>
        <p className="pb-1 text-[15px] text-ink-400 tabular" aria-live="polite">
          {loading ? t.common.loading : t.shop.count(results.length)}
        </p>
      </header>

      {/* Category chips (mobile & tablet) */}
      <div className="no-scrollbar -mx-4 mt-5 flex gap-2 overflow-x-auto px-4 sm:-mx-6 sm:px-6 lg:hidden">
        <Chip active={!category} onClick={() => setCategory(null)}>
          {t.shop.allCategories}
        </Chip>
        {CATEGORY_IDS.map((id) => (
          <Chip key={id} active={category === id} onClick={() => setCategory(id)}>
            {t.categories[id].label}
          </Chip>
        ))}
      </div>

      {/* Toolbar */}
      <div className="sticky top-[var(--header-h)] z-30 -mx-4 mt-4 border-b border-ink-800 bg-ink-950/90 px-4 py-3 backdrop-blur-xl sm:-mx-6 sm:px-6 lg:static lg:mx-0 lg:mt-8 lg:border-0 lg:bg-transparent lg:px-0 lg:py-0 lg:backdrop-blur-none">
        <div className="flex items-center gap-2 lg:ml-[17rem]">
          <div className="relative min-w-0 flex-1">
            <label htmlFor="shop-search" className="sr-only">
              {t.search.label}
            </label>
            <SearchIcon size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
            <input
              id="shop-search"
              type="search"
              value={query}
              onChange={(event) => changeQuery(event.target.value)}
              placeholder={t.shop.searchPlaceholder}
              enterKeyHint="search"
              className="h-11 w-full rounded-lg border border-ink-700 bg-ink-900 pl-10 pr-10 text-base text-ink-50 placeholder:text-ink-500 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15 [&::-webkit-search-cancel-button]:hidden"
            />
            {query && (
              <button
                type="button"
                onClick={() => changeQuery('')}
                aria-label={t.search.clear}
                className="absolute right-0 top-0 flex size-11 items-center justify-center text-ink-400 hover:text-ink-100"
              >
                <CloseIcon size={16} />
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={() => setFiltersOpen(true)}
            className="relative inline-flex h-11 shrink-0 items-center gap-2 rounded-lg border border-ink-700 bg-ink-900 px-3.5 text-[15px] font-medium text-ink-100 transition-colors hover:border-ink-500 lg:hidden"
          >
            <SlidersIcon size={18} />
            {t.shop.filters}
            {activeFilterCount > 0 && (
              <span className="flex size-5 items-center justify-center rounded-full bg-accent text-[11px] font-bold text-accent-fg">
                {activeFilterCount}
              </span>
            )}
          </button>
          <div className="relative hidden shrink-0 sm:block">
            <label htmlFor="shop-sort" className="sr-only">
              {t.shop.sort}
            </label>
            <SortIcon size={18} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-ink-400" />
            <select
              id="shop-sort"
              value={sort}
              onChange={(event) => setSort(event.target.value as SortKey)}
              className="h-11 appearance-none rounded-lg border border-ink-700 bg-ink-900 pl-10 pr-4 text-[15px] text-ink-100 transition-colors hover:border-ink-500 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15"
            >
              {SORT_KEYS.map((key) => (
                <option key={key} value={key}>
                  {t.shop.sortOptions[key]}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 gap-10 lg:mt-6 lg:grid-cols-[15rem_1fr] lg:gap-8">
        <aside className="hidden lg:block" aria-label={t.shop.filters}>
          <div className="sticky top-[calc(var(--header-h)+1.5rem)]">
            <FilterPanel {...filterPanelProps} />
            {activeFilterCount > 0 && (
              <button type="button" onClick={clearAll} className="mt-6 min-h-11 text-[15px] font-semibold text-accent-ink hover:underline">
                {t.shop.clearFilters}
              </button>
            )}
          </div>
        </aside>

        <div className="min-w-0">
          <h2 className="sr-only">{t.nav.allProducts}</h2>
          {(selectedSizes.length > 0 || inStockOnly) && (
            <div className="mb-5 flex flex-wrap gap-2">
              {selectedSizes.map((size) => (
                <RemovableChip key={size} onRemove={() => toggleSize(size)}>
                  {size}
                </RemovableChip>
              ))}
              {inStockOnly && <RemovableChip onRemove={() => setInStock(false)}>{t.shop.onlyInStock}</RemovableChip>}
            </div>
          )}

          {loading ? (
            <ProductGrid withSidebar>
              {Array.from({ length: 6 }, (_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </ProductGrid>
          ) : results.length === 0 ? (
            <EmptyState
              icon={<SearchIcon />}
              title={query.trim() ? t.search.noResultsTitle : t.shop.emptyTitle}
              text={query.trim() ? t.search.noResultsText(query.trim()) : t.shop.emptyText}
              action={
                <Button onClick={clearAll} variant="outline">
                  {t.shop.clearFilters}
                </Button>
              }
            />
          ) : (
            <ProductGrid withSidebar>
              {results.map((product, index) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  customerType={customerType}
                  priority={index < 2}
                  sizes="(min-width: 1024px) 26vw, (min-width: 640px) 33vw, 50vw"
                />
              ))}
            </ProductGrid>
          )}
        </div>
      </div>

      <Dialog
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        side="bottom"
        title={t.shop.filtersTitle}
        footer={
          <div className="flex gap-3">
            <Button variant="outline" onClick={clearAll} disabled={activeFilterCount === 0 && !query} className="shrink-0">
              {t.shop.clearFilters}
            </Button>
            <Button block onClick={() => setFiltersOpen(false)}>
              {t.shop.showResults(results.length)}
            </Button>
          </div>
        }
      >
        <div className="pb-6">
          <FilterPanel {...filterPanelProps} />
          <fieldset className="mt-7">
            <legend className="eyebrow mb-3 text-ink-400">{t.shop.sort}</legend>
            <div className="flex flex-col gap-1">
              {SORT_KEYS.map((key) => (
                <label key={key} className="flex min-h-12 cursor-pointer items-center gap-3 rounded-lg px-1 text-[15px] text-ink-100">
                  <input
                    type="radio"
                    name="shop-sort-mobile"
                    checked={sort === key}
                    onChange={() => setSort(key)}
                    className="size-5 accent-[var(--accent)]"
                  />
                  {t.shop.sortOptions[key]}
                </label>
              ))}
            </div>
          </fieldset>
        </div>
      </Dialog>
    </div>
  );
}

interface FilterPanelProps {
  category: CategoryId | null;
  categoryCounts: Map<CategoryId, number>;
  total: number;
  onCategory: (category: CategoryId | null) => void;
  sizes: string[];
  selectedSizes: string[];
  onToggleSize: (size: string) => void;
  inStockOnly: boolean;
  onInStock: (value: boolean) => void;
}

function FilterPanel({
  category,
  categoryCounts,
  total,
  onCategory,
  sizes,
  selectedSizes,
  onToggleSize,
  inStockOnly,
  onInStock,
}: FilterPanelProps) {
  return (
    <div className="flex flex-col gap-7">
      <fieldset>
        <legend className="eyebrow mb-2 text-ink-400">{t.shop.category}</legend>
        <ul className="flex flex-col">
          {[null, ...CATEGORY_IDS].map((id) => {
            const active = category === id;
            return (
              <li key={id ?? 'all'}>
                <button
                  type="button"
                  aria-pressed={active}
                  onClick={() => onCategory(id)}
                  className={cn(
                    'flex min-h-11 w-full items-center justify-between rounded-lg px-3 text-left text-[15px] transition-colors',
                    active ? 'bg-ink-800 font-semibold text-ink-50' : 'text-ink-300 hover:bg-ink-50/[0.04] hover:text-ink-50',
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <span className={cn('h-4 w-1 -skew-x-12 rounded-sm transition-colors', active ? 'bg-accent' : 'bg-transparent')} />
                    {id ? t.categories[id].label : t.shop.allCategories}
                  </span>
                  <span className="text-sm text-ink-400 tabular">{id ? (categoryCounts.get(id) ?? 0) : total}</span>
                </button>
              </li>
            );
          })}
        </ul>
      </fieldset>

      {sizes.length > 0 && (
        <fieldset>
          <legend className="eyebrow mb-3 text-ink-400">{t.shop.sizes}</legend>
          <div className="flex flex-wrap gap-2">
            {sizes.map((size) => (
              <Chip key={size} active={selectedSizes.includes(size)} onClick={() => onToggleSize(size)} small>
                {size}
              </Chip>
            ))}
          </div>
        </fieldset>
      )}

      <Switch checked={inStockOnly} onChange={onInStock} label={t.shop.onlyInStock} />
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
  small,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
  small?: boolean;
}) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'inline-flex min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-lg border text-[15px] font-medium transition-[border-color,background-color,color] duration-150',
        small ? 'min-w-12 px-3' : 'px-4',
        active
          ? 'border-accent bg-accent-soft text-ink-50 shadow-[inset_0_0_0_1px_var(--accent)]'
          : 'border-ink-700 bg-ink-900 text-ink-200 hover:border-ink-500 hover:text-ink-50',
      )}
    >
      {children}
    </button>
  );
}

function RemovableChip({ children, onRemove }: { children: React.ReactNode; onRemove: () => void }) {
  return (
    <button
      type="button"
      onClick={onRemove}
      className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-ink-800 pl-3.5 pr-2.5 text-sm font-medium text-ink-100 transition-colors hover:bg-ink-750"
    >
      {children}
      <CloseIcon size={14} className="text-ink-400" />
    </button>
  );
}

export function ShopViewSkeleton() {
  return (
    <div className="wrap pt-6 sm:pt-10" aria-hidden="true">
      <Skeleton className="h-4 w-32" />
      <Skeleton className="mt-5 h-14 w-64" />
      <Skeleton className="mt-8 h-11 w-full" />
      <ProductGrid withSidebar className="mt-8 lg:ml-[17rem]">
        {Array.from({ length: 6 }, (_, i) => (
          <ProductCardSkeleton key={i} />
        ))}
      </ProductGrid>
    </div>
  );
}
