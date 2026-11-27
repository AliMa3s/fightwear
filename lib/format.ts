import { siteConfig } from '@/config/site';

const priceFormatter = new Intl.NumberFormat(siteConfig.locale, {
  style: 'currency',
  currency: siteConfig.currency,
});

/** 2495 → "€ 24,95" */
export function formatPrice(cents: number): string {
  return priceFormatter.format(cents / 100);
}

const dateFormatter = new Intl.DateTimeFormat(siteConfig.locale, {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

const shortDateFormatter = new Intl.DateTimeFormat(siteConfig.locale, {
  day: 'numeric',
  month: 'short',
});

const dateTimeFormatter = new Intl.DateTimeFormat(siteConfig.locale, {
  day: 'numeric',
  month: 'short',
  hour: '2-digit',
  minute: '2-digit',
});

export function formatDate(iso: string): string {
  return dateFormatter.format(new Date(iso));
}

export function formatShortDate(iso: string): string {
  return shortDateFormatter.format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return dateTimeFormatter.format(new Date(iso));
}

/** "24,95", "24.95", "€ 24", "24" → 2495 / 2400. Returns null when not a valid amount. */
export function parsePriceInput(value: string): number | null {
  const cleaned = value.replace(/[€\s]/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.');
  if (!/^\d+(\.\d{0,2})?$/.test(cleaned)) return null;
  const amount = Math.round(parseFloat(cleaned) * 100);
  return Number.isFinite(amount) ? amount : null;
}

/** 2495 → "24,95" for editable inputs. */
export function priceToInput(cents: number | null | undefined): string {
  if (cents === null || cents === undefined) return '';
  return (cents / 100).toFixed(2).replace('.', ',');
}

/** VAT that is included in a gross amount. */
export function includedVat(grossCents: number, rate: number = siteConfig.vatRate): number {
  return Math.round(grossCents - grossCents / (1 + rate));
}
