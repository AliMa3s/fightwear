import type { CategoryId, VariantKind } from './types';

/** The fixed shop categories, in display order. Labels live in lib/i18n. */
export const CATEGORY_IDS: CategoryId[] = ['handschoenen', 'bescherming', 'kleding', 'accessoires', 'startersets'];

export const CATEGORY_IMAGES: Record<CategoryId, string> = {
  handschoenen: 'categories/handschoenen',
  kleding: 'categories/kleding',
  bescherming: 'categories/bescherming',
  accessoires: 'categories/accessoires',
  startersets: 'products/gloves-red-2',
};

export function isCategoryId(value: unknown): value is CategoryId {
  return typeof value === 'string' && (CATEGORY_IDS as string[]).includes(value);
}

export interface SizeGroup {
  label: string;
  options: string[];
}

/** Common sizes offered as tick boxes in the admin product form. */
export const SIZE_PRESETS: Record<CategoryId, { kind: Exclude<VariantKind, 'geen'>; groups: SizeGroup[] }> = {
  handschoenen: {
    kind: 'gewicht',
    groups: [{ label: 'Gewicht', options: ['6 oz', '8 oz', '10 oz', '12 oz', '14 oz', '16 oz'] }],
  },
  kleding: {
    kind: 'maat',
    groups: [
      { label: 'Volwassenen', options: ['XS', 'S', 'M', 'L', 'XL', 'XXL'] },
      { label: 'Kinderen (cm)', options: ['116', '128', '140', '152', '164'] },
    ],
  },
  bescherming: {
    kind: 'maat',
    groups: [
      { label: 'Maat', options: ['XS', 'S', 'M', 'L', 'XL'] },
      { label: 'Leeftijd', options: ['Junior', 'Senior'] },
    ],
  },
  accessoires: {
    kind: 'maat',
    groups: [
      { label: 'Maat', options: ['S', 'M', 'L'] },
      { label: 'Lengte', options: ['2,5 m', '3,5 m', '4,5 m'] },
    ],
  },
  startersets: {
    kind: 'maat',
    groups: [
      { label: 'Set', options: ['XS', 'S', 'M', 'L', 'XL'] },
      { label: 'Leeftijd', options: ['Junior', 'Senior'] },
    ],
  },
};

export const ONE_SIZE_ID = 'een-maat';

/** All known size labels in a sensible order (used to sort filter chips). */
export const SIZE_ORDER: string[] = Array.from(
  new Set(CATEGORY_IDS.flatMap((c) => SIZE_PRESETS[c].groups.flatMap((g) => g.options))),
);

export function sizeRank(label: string): number {
  const index = SIZE_ORDER.indexOf(label);
  return index === -1 ? SIZE_ORDER.length : index;
}

export function variantIdFromLabel(label: string): string {
  return (
    label
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'maat'
  );
}

/** Variants with this much stock or less count as "bijna uitverkocht". */
export const LOW_STOCK_THRESHOLD = 3;

export function totalStock(product: { variants: Array<{ stock: number }> }): number {
  return product.variants.reduce((sum, variant) => sum + variant.stock, 0);
}
