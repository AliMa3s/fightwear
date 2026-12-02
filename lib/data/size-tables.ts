/**
 * Size tables (maattabellen) per category, edited in Beheer → Maattabellen.
 * Demo implementation on localStorage; until someone saves, the defaults below are used.
 */
import { t } from '@/lib/i18n';
import type { CategoryId, SizeTable } from '@/lib/types';
import { randomId } from '@/lib/utils';
import { notify } from './events';
import { KEYS, readJSON, removeKey, writeJSON } from './storage';

const g = t.sizeGuide;
const h = g.headers;

export const DEFAULT_SIZE_TABLES: SizeTable[] = [
  { id: 'startersets', category: 'startersets', title: g.starterSets, headers: g.starterHeaders, rows: g.starter },
  { id: 'handschoenen', category: 'handschoenen', title: t.categories.handschoenen.label, headers: [h.weight, h.bodyWeight, h.use], rows: g.gloves },
  { id: 'kleding-volwassenen', category: 'kleding', title: g.clothingAdults, headers: [h.size, h.chest, h.length], rows: g.adults },
  { id: 'kleding-kinderen', category: 'kleding', title: g.clothingKids, headers: [h.size, h.height, h.age], rows: g.kids },
  { id: 'bescherming', category: 'bescherming', title: t.categories.bescherming.label, headers: [h.size, h.height, h.headCircumference], rows: g.protection },
];

export async function getSizeTables(): Promise<SizeTable[]> {
  return readJSON<SizeTable[] | null>(KEYS.sizeTables, null) ?? DEFAULT_SIZE_TABLES;
}

export async function getSizeTablesFor(category: CategoryId): Promise<SizeTable[]> {
  return (await getSizeTables()).filter((table) => table.category === category);
}

/** Saves all tables at once; empty rows are dropped. */
export async function saveSizeTables(tables: SizeTable[]): Promise<void> {
  const clean = tables.map((table) => ({
    ...table,
    title: table.title.trim(),
    headers: table.headers.map((cell) => cell.trim()),
    rows: table.rows.map((row) => row.map((cell) => cell.trim())).filter((row) => row.some(Boolean)),
  }));
  writeJSON(KEYS.sizeTables, clean);
  notify('sizeTables');
}

export async function resetSizeTables(): Promise<void> {
  removeKey(KEYS.sizeTables);
  notify('sizeTables');
}

export function newSizeTable(category: CategoryId): SizeTable {
  return { id: randomId('maattabel-', 6), category, title: t.categories[category].label, headers: [h.size, ''], rows: [['', '']] };
}
