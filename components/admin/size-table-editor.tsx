'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/field';
import { MinusIcon, PlusIcon, TrashIcon } from '@/components/ui/icons';
import { Skeleton } from '@/components/ui/misc';
import { useToast } from '@/components/ui/toast';
import { CATEGORY_IDS } from '@/lib/catalog';
import { newSizeTable, resetSizeTables, saveSizeTables } from '@/lib/data/size-tables';
import { useSizeTables } from '@/lib/hooks/use-data';
import { t } from '@/lib/i18n';
import type { CategoryId, SizeTable } from '@/lib/types';
import { AdminCard, AdminPageHeader } from './admin-shell';

const s = t.admin.sizeTables;
const cellClass =
  'h-10 w-full min-w-[7rem] rounded-lg border border-ink-700 bg-ink-950 px-2.5 text-[15px] text-ink-50 outline-none transition-colors focus:border-accent';

/** Beheer → Maattabellen: edit the size tables shown on product pages, per category. */
export function SizeTableEditor() {
  const { tables, loading } = useSizeTables();
  const toast = useToast();
  // Edits live in `edited`; until the first edit (or after saving) the stored tables are shown.
  const [edited, setEdited] = useState<SizeTable[] | null>(null);
  const [newCategory, setNewCategory] = useState<CategoryId>('startersets');
  const draft = edited ?? (loading ? null : tables);
  const setDraft = (update: (current: SizeTable[]) => SizeTable[] | null) => setEdited((current) => update(current ?? tables));

  if (draft === null) {
    return (
      <>
        <AdminPageHeader title={s.title} intro={s.intro} />
        <Skeleton className="h-64 rounded-2xl" />
      </>
    );
  }

  const dirty = JSON.stringify(draft) !== JSON.stringify(tables);
  const change = (id: string, update: (table: SizeTable) => SizeTable) =>
    setDraft((current) => current.map((table) => (table.id === id ? update(table) : table)));

  const save = async () => {
    await saveSizeTables(draft);
    setEdited(null); // show the cleaned, stored version
    toast({ title: s.saved });
  };

  const reset = async () => {
    await resetSizeTables();
    setEdited(null);
    toast({ title: s.resetDone });
  };

  return (
    <>
      <AdminPageHeader
        title={s.title}
        intro={s.intro}
        action={
          <Button onClick={save} disabled={!dirty}>
            {s.save}
          </Button>
        }
      />
      {dirty && <p className="mb-4 rounded-xl bg-warning/10 px-4 py-3 text-sm font-medium text-warning">{s.unsaved}</p>}

      <div className="flex flex-col gap-8">
        {CATEGORY_IDS.map((category) => {
          const ofCategory = draft.filter((table) => table.category === category);
          return (
            <section key={category} aria-labelledby={`cat-${category}`}>
              <h2 id={`cat-${category}`} className="mb-3 text-lg font-semibold text-ink-50">
                {t.categories[category].label}
              </h2>
              {ofCategory.length === 0 && <p className="text-sm text-ink-400">{s.none}</p>}
              <div className="flex flex-col gap-4">
                {ofCategory.map((table) => (
                  <TableCard
                    key={table.id}
                    table={table}
                    onChange={(update) => change(table.id, update)}
                    onRemove={() => setDraft((current) => current.filter((x) => x.id !== table.id))}
                  />
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <AdminCard className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex flex-1 flex-col gap-1.5 text-sm font-medium text-ink-200">
          {s.addFor}
          <Select value={newCategory} onChange={(e) => setNewCategory(e.target.value as CategoryId)}>
            {CATEGORY_IDS.map((id) => (
              <option key={id} value={id}>
                {t.categories[id].label}
              </option>
            ))}
          </Select>
        </label>
        <Button variant="subtle" onClick={() => setDraft((current) => [...current!, newSizeTable(newCategory)])}>
          <PlusIcon size={18} />
          {s.add}
        </Button>
      </AdminCard>

      <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-between">
        <Button variant="ghost" onClick={reset}>
          {s.reset}
        </Button>
        <Button onClick={save} disabled={!dirty}>
          {s.save}
        </Button>
      </div>
    </>
  );
}

function TableCard({
  table,
  onChange,
  onRemove,
}: {
  table: SizeTable;
  onChange: (update: (table: SizeTable) => SizeTable) => void;
  onRemove: () => void;
}) {
  const columns = table.headers.length;
  const setCell = (row: number, col: number, value: string) =>
    onChange((x) => ({ ...x, rows: x.rows.map((r, i) => (i === row ? r.map((c, j) => (j === col ? value : c)) : r)) }));

  return (
    <AdminCard className="p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <label className="flex flex-1 flex-col gap-1.5 text-sm font-medium text-ink-200">
          {s.tableTitle}
          <input className={cellClass} value={table.title} onChange={(e) => onChange((x) => ({ ...x, title: e.target.value }))} />
        </label>
        <label className="flex flex-col gap-1.5 text-sm font-medium text-ink-200 sm:w-48">
          {s.category}
          <Select value={table.category} onChange={(e) => onChange((x) => ({ ...x, category: e.target.value as CategoryId }))}>
            {CATEGORY_IDS.map((id) => (
              <option key={id} value={id}>
                {t.categories[id].label}
              </option>
            ))}
          </Select>
        </label>
        <Button variant="danger" size="sm" onClick={onRemove}>
          <TrashIcon size={16} />
          {s.removeTable}
        </Button>
      </div>

      <div className="mt-4 overflow-x-auto">
        <table className="w-full border-separate border-spacing-1.5">
          <thead>
            <tr>
              {table.headers.map((header, col) => (
                <th key={col} scope="col" className="p-0">
                  <input
                    aria-label={s.header(col + 1)}
                    className={`${cellClass} font-semibold uppercase tracking-wide`}
                    value={header}
                    onChange={(e) => onChange((x) => ({ ...x, headers: x.headers.map((h, j) => (j === col ? e.target.value : h)) }))}
                  />
                </th>
              ))}
              <th className="w-11 p-0" />
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {Array.from({ length: columns }, (_, col) => (
                  <td key={col} className="p-0">
                    <input
                      aria-label={s.cell(rowIndex + 1, col + 1)}
                      className={cellClass}
                      value={row[col] ?? ''}
                      onChange={(e) => setCell(rowIndex, col, e.target.value)}
                    />
                  </td>
                ))}
                <td className="p-0">
                  <button
                    type="button"
                    aria-label={s.removeRow(rowIndex + 1)}
                    onClick={() => onChange((x) => ({ ...x, rows: x.rows.filter((_, i) => i !== rowIndex) }))}
                    className="flex size-10 items-center justify-center rounded-lg text-ink-400 hover:bg-danger/10 hover:text-danger"
                  >
                    <MinusIcon size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="subtle" size="sm" onClick={() => onChange((x) => ({ ...x, rows: [...x.rows, Array(columns).fill('')] }))}>
          <PlusIcon size={16} />
          {s.addRow}
        </Button>
        <Button
          variant="subtle"
          size="sm"
          onClick={() => onChange((x) => ({ ...x, headers: [...x.headers, ''], rows: x.rows.map((r) => [...r, '']) }))}
        >
          <PlusIcon size={16} />
          {s.addColumn}
        </Button>
        {columns > 1 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => onChange((x) => ({ ...x, headers: x.headers.slice(0, -1), rows: x.rows.map((r) => r.slice(0, columns - 1)) }))}
          >
            <MinusIcon size={16} />
            {s.removeColumn}
          </Button>
        )}
      </div>
    </AdminCard>
  );
}
