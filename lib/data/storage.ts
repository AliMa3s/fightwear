/**
 * localStorage helpers for the demo. Everything lives under one prefix so
 * "Demo resetten" can wipe it in one go. Only used inside lib/data and lib/payments.
 */
import { siteConfig } from '@/config/site';
import { BRAND_HOODIE_NAME, createSeed, SEED_VERSION } from '@/data/seed';
import { setStorageKeyResolver, type DataTopic } from './events';
import { clearPhotos } from './photos';

/** Internal name, never shown. Renaming it would make every browser lose its demo data. */
const PREFIX = 'fastgear:v1:';

export const KEYS = {
  seeded: 'seeded',
  products: 'products',
  users: 'users',
  orders: 'orders',
  orderCounter: 'order-counter',
  cart: 'cart',
  session: 'session',
  adminSession: 'admin-session',
  payments: 'payments',
} as const;

type Key = (typeof KEYS)[keyof typeof KEYS];

const KEY_TOPICS: Record<Key, DataTopic | 'all'> = {
  seeded: 'all',
  products: 'products',
  users: 'users',
  orders: 'orders',
  'order-counter': 'orders',
  cart: 'cart',
  session: 'session',
  'admin-session': 'admin',
  payments: 'payments',
};

setStorageKeyResolver((fullKey) => {
  if (!fullKey.startsWith(PREFIX)) return null;
  return KEY_TOPICS[fullKey.slice(PREFIX.length) as Key] ?? null;
});

export class StorageFullError extends Error {
  constructor() {
    super('De opslag van deze browser is vol.');
    this.name = 'StorageFullError';
  }
}

function hasStorage(): boolean {
  try {
    return typeof window !== 'undefined' && !!window.localStorage;
  } catch {
    return false;
  }
}

export function readJSON<T>(key: Key, fallback: T): T {
  if (!hasStorage()) return fallback;
  try {
    const raw = window.localStorage.getItem(PREFIX + key);
    return raw === null ? fallback : (JSON.parse(raw) as T);
  } catch {
    return fallback;
  }
}

export function writeJSON(key: Key, value: unknown): void {
  if (!hasStorage()) return;
  try {
    window.localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch {
    throw new StorageFullError();
  }
}

export function removeKey(key: Key): void {
  if (!hasStorage()) return;
  window.localStorage.removeItem(PREFIX + key);
}

/** Remove every key of this demo from localStorage. */
export function clearAllKeys(): void {
  if (!hasStorage()) return;
  const keys: string[] = [];
  for (let i = 0; i < window.localStorage.length; i++) {
    const key = window.localStorage.key(i);
    if (key?.startsWith(PREFIX)) keys.push(key);
  }
  keys.forEach((key) => window.localStorage.removeItem(key));
}

/**
 * The shop was called FAST Gear and then FIGHT Gear. Demo data already stored in a browser keeps its
 * accounts, orders, cart and edits: only an old name, and the hoodie named after it, get the current one.
 */
function renameStoredBrand(): boolean {
  const read = (key: Key) => window.localStorage.getItem(PREFIX + key);
  const renames: Array<[from: string, to: string]> = [
    ['FAST Zip Hoodie', BRAND_HOODIE_NAME],
    ['FIGHT Zip Hoodie', BRAND_HOODIE_NAME],
    ['FAST Gear', siteConfig.name],
    ['FIGHT Gear', siteConfig.name],
  ];
  // Someone may already have added a product with the new id in the admin: then the old id stays.
  if (!read(KEYS.products)?.includes('"id":"fight-zip-hoodie"')) renames.push(['fast-zip-hoodie', 'fight-zip-hoodie']);
  try {
    for (const key of [KEYS.cart, KEYS.orders, KEYS.payments, KEYS.products]) {
      const raw = read(key);
      if (raw === null) continue;
      const renamed = renames.reduce((text, [from, to]) => text.replaceAll(from, to), raw);
      if (renamed !== raw) window.localStorage.setItem(PREFIX + key, renamed);
    }
    return true;
  } catch {
    return false; // Storage full: try again on the next visit.
  }
}

/**
 * Load the seed data on the very first visit (or after a reset). When a new release
 * ships different seed data (SEED_VERSION), the demo starts fresh in this browser.
 */
export function ensureSeeded(): void {
  if (!hasStorage()) return;
  const marker = readJSON<{ version?: number; brand?: string } | null>(KEYS.seeded, null);
  if (marker?.version === SEED_VERSION) {
    if (marker.brand !== siteConfig.name && renameStoredBrand()) writeJSON(KEYS.seeded, { ...marker, brand: siteConfig.name });
    return;
  }
  if (marker) {
    const adminSession = readJSON<unknown>(KEYS.adminSession, null);
    clearAllKeys();
    if (adminSession) writeJSON(KEYS.adminSession, adminSession);
    void clearPhotos();
  }
  const seed = createSeed(new Date());
  writeJSON(KEYS.products, seed.products);
  writeJSON(KEYS.users, seed.users);
  writeJSON(KEYS.orders, seed.orders);
  writeJSON(KEYS.orderCounter, seed.orderCounter);
  writeJSON(KEYS.seeded, { version: SEED_VERSION, at: new Date().toISOString(), brand: siteConfig.name });
}
