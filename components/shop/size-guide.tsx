'use client';

import { Dialog } from '@/components/ui/dialog';
import { t } from '@/lib/i18n';
import type { SizeTable } from '@/lib/types';

function Table({ caption, headers, rows }: { caption: string; headers: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto rounded-xl border border-ink-750">
      <table className="w-full text-left text-[15px]">
        <caption className="bg-ink-850 px-4 py-3 text-left font-display text-lg font-bold uppercase tracking-[0.04em] text-ink-50">
          {caption}
        </caption>
        <thead>
          <tr className="border-y border-ink-750 text-[13px] uppercase tracking-wider text-ink-400">
            {headers.map((header, index) => (
              <th key={index} scope="col" className="whitespace-nowrap px-4 py-2.5 font-semibold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-b border-ink-800 last:border-0">
              {row.map((cell, index) =>
                index === 0 ? (
                  <th key={index} scope="row" className="px-4 py-2.5 font-semibold text-ink-50">
                    {cell}
                  </th>
                ) : (
                  <td key={index} className="px-4 py-2.5 text-ink-300">
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The size tables of the product's category (edited in Beheer → Maattabellen). */
export function SizeGuideDialog({ open, onClose, tables }: { open: boolean; onClose: () => void; tables: SizeTable[] }) {
  return (
    <Dialog open={open} onClose={onClose} title={t.sizeGuide.title} description={t.sizeGuide.intro} width="48rem" bodyClassName="py-5">
      <div className="flex flex-col gap-5 pb-2">
        {tables.map((table) => (
          <div key={table.id}>
            <Table caption={table.title} headers={table.headers} rows={table.rows} />
          </div>
        ))}
        <p className="text-sm text-ink-400">{t.sizeGuide.note}</p>
      </div>
    </Dialog>
  );
}
