/**
 * Product repository (demo implementation on localStorage).
 * Swap this file for a Supabase implementation with the same async signatures.
 */
import { SEED_PRODUCT_IDS } from '@/data/seed';
import type { Product, ProductInput } from '@/lib/types';
import { randomId, slugify } from '@/lib/utils';
import { notify } from './events';
import { deletePhotos } from './photos';
import { ensureSeeded, KEYS, readJSON, writeJSON } from './storage';

function readAll(): Product[] {
  ensureSeeded();
  return readJSON<Product[]>(KEYS.products, []);
}

function writeAll(products: Product[]) {
  writeJSON(KEYS.products, products);
  notify('products');
}

const bySortOrder = (a: Product, b: Product) => a.sortOrder - b.sortOrder || a.name.localeCompare(b.name, 'nl');

export async function getProducts(options: { includeHidden?: boolean } = {}): Promise<Product[]> {
  const all = readAll().sort(bySortOrder);
  return options.includeHidden ? all : all.filter((product) => product.visible);
}

export async function getProduct(id: string, options: { includeHidden?: boolean } = {}): Promise<Product | null> {
  const product = readAll().find((p) => p.id === id) ?? null;
  if (!product) return null;
  return product.visible || options.includeHidden ? product : null;
}

function uniqueId(name: string, existing: Product[]): string {
  const base = slugify(name) || 'product';
  // Seed ids are reserved for their pre-rendered pages, even after a seed product is deleted.
  if (!existing.some((p) => p.id === base) && !SEED_PRODUCT_IDS.has(base)) return base;
  return `${base}-${randomId('', 4)}`;
}

/** Create (no id) or update (with id) a product. */
export async function saveProduct(input: ProductInput): Promise<Product> {
  const products = readAll();
  const now = new Date().toISOString();
  const existingIndex = input.id ? products.findIndex((p) => p.id === input.id) : -1;

  if (existingIndex >= 0) {
    const previous = products[existingIndex];
    const updated: Product = {
      ...previous,
      ...input,
      id: previous.id,
      sortOrder: input.sortOrder ?? previous.sortOrder,
      createdAt: previous.createdAt,
      updatedAt: now,
    };
    // Clean up uploaded photos that were removed in the form.
    const keptUploads = new Set(updated.images.flatMap((img) => (img.kind === 'upload' ? [img.id] : [])));
    const removed = previous.images.flatMap((img) => (img.kind === 'upload' && !keptUploads.has(img.id) ? [img.id] : []));
    products[existingIndex] = updated;
    writeAll(products);
    if (removed.length) await deletePhotos(removed);
    return updated;
  }

  const created: Product = {
    ...input,
    id: uniqueId(input.name, products),
    // New products appear first under "Aanbevolen".
    sortOrder: input.sortOrder ?? Math.min(0, ...products.map((p) => p.sortOrder)) - 1,
    createdAt: now,
    updatedAt: now,
  };
  writeAll([...products, created]);
  return created;
}

export async function setProductVisibility(id: string, visible: boolean): Promise<Product> {
  const products = readAll();
  const product = products.find((p) => p.id === id);
  if (!product) throw new Error('Product niet gevonden');
  product.visible = visible;
  product.updatedAt = new Date().toISOString();
  writeAll(products);
  return product;
}

export async function deleteProduct(id: string): Promise<void> {
  const products = readAll();
  const product = products.find((p) => p.id === id);
  if (!product) return;
  writeAll(products.filter((p) => p.id !== id));
  const uploads = product.images.flatMap((img) => (img.kind === 'upload' ? [img.id] : []));
  if (uploads.length) await deletePhotos(uploads);
}

export interface StockLine {
  productId: string;
  variantId: string;
  quantity: number;
}

export interface StockProblem extends StockLine {
  available: number;
}

export async function checkStock(lines: StockLine[]): Promise<StockProblem[]> {
  const products = readAll();
  const problems: StockProblem[] = [];
  for (const line of lines) {
    const variant = products.find((p) => p.id === line.productId)?.variants.find((v) => v.id === line.variantId);
    const available = variant?.stock ?? 0;
    if (available < line.quantity) problems.push({ ...line, available });
  }
  return problems;
}

/**
 * Lower (negative delta) or raise stock. When lowering, throws if there is not enough
 * stock unless `clampAtZero` is set. In the real backend this is one database transaction.
 */
export async function adjustStock(
  lines: StockLine[],
  direction: 'decrease' | 'increase',
  options: { clampAtZero?: boolean } = {},
): Promise<void> {
  const products = readAll();
  if (direction === 'decrease' && !options.clampAtZero) {
    const problems = await checkStock(lines);
    if (problems.length) throw new StockError(problems);
  }
  for (const line of lines) {
    const variant = products.find((p) => p.id === line.productId)?.variants.find((v) => v.id === line.variantId);
    if (!variant) continue;
    variant.stock =
      direction === 'decrease' ? Math.max(0, variant.stock - line.quantity) : variant.stock + line.quantity;
  }
  writeAll(products);
}

export class StockError extends Error {
  constructor(public problems: StockProblem[]) {
    super('Onvoldoende voorraad');
    this.name = 'StockError';
  }
}
