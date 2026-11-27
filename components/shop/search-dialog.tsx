'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { ProductImage } from '@/components/product-image';
import { Price } from '@/components/price';
import { useAuth } from '@/components/providers/auth-provider';
import { IconButton } from '@/components/ui/button';
import { Dialog } from '@/components/ui/dialog';
import { ArrowRightIcon, CloseIcon, SearchIcon } from '@/components/ui/icons';
import { useProducts } from '@/lib/hooks/use-data';
import { t } from '@/lib/i18n';
import { getPrice } from '@/lib/pricing';
import { routes } from '@/lib/routes';
import { SHOP_SEARCH_EVENT, searchProducts } from '@/lib/search';

export function SearchDialog({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const [query, setQuery] = useState('');
  const { products } = useProducts();
  const { user } = useAuth();
  const results = useMemo(() => (query.trim() ? searchProducts(products, query) : []), [products, query]);

  const close = () => {
    onClose();
  };

  const goToShop = (q: string) => {
    close();
    if (pathname.startsWith('/shop')) {
      // Already on the shop page: hand the query over without a navigation.
      window.dispatchEvent(new CustomEvent(SHOP_SEARCH_EVENT, { detail: q }));
      const params = new URLSearchParams(window.location.search);
      params.set('q', q);
      window.history.replaceState(null, '', `?${params.toString()}`);
    } else {
      router.push(routes.shop({ q }));
    }
  };

  return (
    <Dialog open={open} onClose={close} side="top" title={t.search.title} hideTitle hideClose bodyClassName="px-0 sm:px-0">
      <div className="wrap pb-6 pt-4">
        <div className="flex items-center gap-2">
        <form
          role="search"
          onSubmit={(event) => {
            event.preventDefault();
            if (query.trim()) goToShop(query.trim());
          }}
          className="relative flex-1"
        >
          <label htmlFor="site-search" className="sr-only">
            {t.search.label}
          </label>
          <SearchIcon className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
          <input
            id="site-search"
            type="search"
            autoFocus
            autoComplete="off"
            enterKeyHint="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={t.search.placeholder}
            className="h-14 w-full rounded-xl border border-ink-700 bg-ink-850 pl-12 pr-12 text-[17px] text-ink-50 placeholder:text-ink-500 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15 [&::-webkit-search-cancel-button]:hidden"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label={t.search.clear}
              className="absolute right-1.5 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-ink-400 hover:text-ink-100"
            >
              <CloseIcon size={18} />
            </button>
          )}
        </form>
        <IconButton label={t.common.close} onClick={close} className="-mr-2">
          <CloseIcon />
        </IconButton>
        </div>

        {!query.trim() ? (
          <div className="mt-6">
            <p className="eyebrow text-ink-400">{t.search.popular}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {t.search.suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => setQuery(suggestion)}
                  className="min-h-11 rounded-full border border-ink-700 px-4 text-[15px] text-ink-200 transition-colors hover:border-ink-400 hover:text-ink-50"
                >
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : results.length === 0 ? (
          <div className="mt-8 rounded-xl border border-dashed border-ink-700 px-5 py-8 text-center">
            <p className="heading text-2xl text-ink-50">{t.search.noResultsTitle}</p>
            <p className="mx-auto mt-2 max-w-sm text-[15px] text-ink-400">{t.search.noResultsText(query.trim())}</p>
            <Link href={routes.shop()} onClick={close} className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-accent-ink">
              {t.nav.allProducts} <ArrowRightIcon size={18} />
            </Link>
          </div>
        ) : (
          <div className="mt-5">
            <p className="text-sm text-ink-400" aria-live="polite">
              {t.search.resultsFor(query.trim())}
            </p>
            <ul className="mt-3 grid gap-1 sm:grid-cols-2">
              {results.slice(0, 6).map((product) => (
                <li key={product.id}>
                  <Link
                    href={routes.product(product.id)}
                    onClick={close}
                    className="flex items-center gap-4 rounded-xl p-2 transition-colors hover:bg-ink-50/[0.05]"
                  >
                    <ProductImage image={product.images[0]} className="size-16 shrink-0 rounded-lg bg-ink-800 object-cover" sizes="64px" />
                    <span className="flex min-w-0 flex-1 flex-col gap-1">
                      <span className="truncate font-medium text-ink-50">{product.name}</span>
                      <Price info={getPrice(product, user?.customerType)} size="sm" showLabel={false} />
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {results.length > 6 && (
              <button
                type="button"
                onClick={() => goToShop(query.trim())}
                className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-accent-ink"
              >
                {t.search.seeAll(results.length)} <ArrowRightIcon size={18} />
              </button>
            )}
          </div>
        )}
      </div>
    </Dialog>
  );
}
