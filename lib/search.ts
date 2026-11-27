import { t } from './i18n';
import type { Product } from './types';
import { matchesSearch } from './utils';

/** Fired by the header search when the shop page is already open. */
export const SHOP_SEARCH_EVENT = 'fastgear:shop-search';

export function searchProducts(products: Product[], query: string): Product[] {
  const q = query.trim();
  if (!q) return products;
  return products.filter((p) =>
    matchesSearch(
      `${p.name} ${t.categories[p.category].label} ${p.description} ${p.variants.map((v) => v.label).join(' ')}`,
      q,
    ),
  );
}
