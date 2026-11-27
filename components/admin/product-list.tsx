'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ProductImage } from '@/components/product-image';
import { ButtonLink } from '@/components/ui/button';
import { Switch } from '@/components/ui/field';
import { ChevronRightIcon, PlusIcon, SearchIcon, TagIcon } from '@/components/ui/icons';
import { EmptyState, ProductBadge, Skeleton } from '@/components/ui/misc';
import { useToast } from '@/components/ui/toast';
import { CATEGORY_IDS, LOW_STOCK_THRESHOLD, totalStock } from '@/lib/catalog';
import { setProductVisibility } from '@/lib/data/products';
import { formatPrice } from '@/lib/format';
import { useProducts } from '@/lib/hooks/use-data';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import type { CategoryId, Product } from '@/lib/types';
import { cn, matchesSearch } from '@/lib/utils';
import { AdminPageHeader } from './admin-shell';

export function ProductList() {
  const { products, loading } = useProducts({ includeHidden: true });
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<CategoryId | null>(null);

  const filtered = useMemo(
    () =>
      products.filter(
        (p) => (!category || p.category === category) && (!query.trim() || matchesSearch(`${p.name} ${t.categories[p.category].label}`, query)),
      ),
    [products, category, query],
  );

  const toggle = async (product: Product, visible: boolean) => {
    await setProductVisibility(product.id, visible);
    toast({ tone: visible ? 'success' : 'info', title: visible ? t.admin.products.visibleOn(product.name) : t.admin.products.visibleOff(product.name) });
  };

  return (
    <div>
      <AdminPageHeader
        title={t.admin.products.title}
        intro={t.admin.products.intro}
        action={
          <ButtonLink href={routes.admin.newProduct} font="body" shape="soft" size="lg" icon={<PlusIcon size={20} />} className="w-full sm:w-auto">
            {t.admin.products.new}
          </ButtonLink>
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <label htmlFor="admin-product-search" className="sr-only">
            {t.admin.products.search}
          </label>
          <SearchIcon size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            id="admin-product-search"
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.admin.products.search}
            className="h-12 w-full rounded-xl border border-ink-700 bg-ink-900 pl-11 pr-4 text-base text-ink-50 placeholder:text-ink-500 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15"
          />
        </div>
      </div>
      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {[null, ...CATEGORY_IDS].map((id) => {
          const active = category === id;
          const count = id ? products.filter((p) => p.category === id).length : products.length;
          return (
            <button
              key={id ?? 'all'}
              type="button"
              aria-pressed={active}
              onClick={() => setCategory(id)}
              className={cn(
                'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[15px] font-medium transition-colors',
                active ? 'border-ink-50 bg-ink-50 text-ink-950' : 'border-ink-700 text-ink-200 hover:border-ink-500',
              )}
            >
              {id ? t.categories[id].label : t.admin.products.all}
              <span className={cn('text-sm', active ? 'text-ink-600' : 'text-ink-500')}>{count}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        {loading ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-24 rounded-2xl" />
            ))}
          </div>
        ) : products.length === 0 ? (
          <EmptyState
            icon={<TagIcon />}
            title={t.admin.products.emptyTitle}
            text={t.admin.products.emptyText}
            action={
              <ButtonLink href={routes.admin.newProduct} font="body" shape="soft">
                {t.admin.products.new}
              </ButtonLink>
            }
          />
        ) : filtered.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-ink-700 p-8 text-center text-[15px] text-ink-400">{t.admin.products.noResults}</p>
        ) : (
          <ul className="flex flex-col gap-2.5">
            {filtered.map((product) => (
              <ProductRow key={product.id} product={product} onToggle={toggle} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function ProductRow({ product, onToggle }: { product: Product; onToggle: (product: Product, visible: boolean) => void }) {
  const stock = totalStock(product);
  const lowCount = product.variants.filter((v) => v.stock > 0 && v.stock <= LOW_STOCK_THRESHOLD).length;
  const outCount = product.variants.filter((v) => v.stock === 0).length;

  return (
    <li
      className={cn(
        'relative flex items-center gap-3 rounded-2xl border bg-ink-900 p-3 transition-colors sm:gap-4 sm:p-4',
        product.visible ? 'border-ink-800 hover:border-ink-600' : 'border-ink-800/60 bg-ink-925',
      )}
    >
      <div className="relative shrink-0">
        <ProductImage
          image={product.images[0]}
          sizes="80px"
          className={cn('size-16 rounded-xl bg-ink-800 object-cover sm:size-20', !product.visible && 'opacity-50 grayscale')}
        />
        {product.badge && <ProductBadge badge={product.badge} className="absolute -bottom-1.5 left-1 h-5 px-1.5 [&_span]:text-[10px]" />}
      </div>
      <div className="min-w-0 flex-1">
        <Link
          href={routes.admin.editProduct(product.id)}
          className="block truncate text-[15px] font-semibold text-ink-50 after:absolute after:inset-0 after:rounded-2xl after:content-[''] sm:text-base"
          aria-label={t.admin.products.editProduct(product.name)}
        >
          {product.name}
        </Link>
        <p className="mt-0.5 text-sm text-ink-400">
          {t.categories[product.category].label} · <span className="text-ink-200 tabular">{formatPrice(product.price)}</span>
          {product.discount && <span className="ml-1.5 text-accent-ink">· {t.admin.products.discount}</span>}
        </p>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px]">
          <span className={cn('tabular', stock === 0 ? 'text-danger' : 'text-ink-400')}>
            {stock === 0 ? t.admin.products.outOfStock : t.admin.products.stockTotal(stock)}
          </span>
          {stock > 0 && outCount > 0 && <span className="rounded-full bg-danger/12 px-2 py-0.5 font-medium text-danger">{outCount}× {t.admin.products.outOfStock.toLowerCase()}</span>}
          {lowCount > 0 && <span className="rounded-full bg-warning/12 px-2 py-0.5 font-medium text-warning">{lowCount}× {t.admin.products.lowStock.toLowerCase()}</span>}
        </p>
      </div>
      <div className="relative z-10 flex shrink-0 flex-col items-end gap-1 sm:flex-row sm:items-center sm:gap-4">
        <div className="flex flex-col items-center gap-0.5">
          <Switch checked={product.visible} onChange={(visible) => onToggle(product, visible)} label={`${t.admin.products.visible}: ${product.name}`} hideLabel />
          <span className={cn('text-[12px] font-medium', product.visible ? 'text-ink-300' : 'text-ink-500')}>
            {product.visible ? t.admin.products.visibleShort : t.admin.products.hidden}
          </span>
        </div>
        <ChevronRightIcon size={20} className="hidden text-ink-500 sm:block" />
      </div>
    </li>
  );
}
