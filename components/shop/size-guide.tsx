'use client';

import { Dialog } from '@/components/ui/dialog';
import { t } from '@/lib/i18n';
import type { CategoryId } from '@/lib/types';

function Table({ caption, headers, rows }: { caption: string; headers: string[]; rows: string[][] }) {
  return (
    <div className="overflow-hidden rounded-xl border border-ink-750">
      <table className="w-full text-left text-[15px]">
        <caption className="bg-ink-850 px-4 py-3 text-left font-display text-lg font-bold uppercase tracking-[0.04em] text-ink-50">
          {caption}
        </caption>
        <thead>
          <tr className="border-y border-ink-750 text-[13px] uppercase tracking-wider text-ink-400">
            {headers.map((header) => (
              <th key={header} scope="col" className="px-4 py-2.5 font-semibold">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="border-b border-ink-800 last:border-0">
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

export function SizeGuideDialog({ open, onClose, category }: { open: boolean; onClose: () => void; category: CategoryId }) {
  const h = t.sizeGuide.headers;
  return (
    <Dialog open={open} onClose={onClose} title={t.sizeGuide.title} description={t.sizeGuide.intro} width="36rem" bodyClassName="py-5">
      <div className="flex flex-col gap-5 pb-2">
        {category === 'handschoenen' && (
          <Table caption={t.categories.handschoenen.label} headers={[h.weight, h.bodyWeight, h.use]} rows={t.sizeGuide.gloves} />
        )}
        {category === 'kleding' && (
          <>
            <Table caption={t.sizeGuide.clothingAdults} headers={[h.size, h.chest, h.length]} rows={t.sizeGuide.adults} />
            <Table caption={t.sizeGuide.clothingKids} headers={[h.size, h.height, h.age]} rows={t.sizeGuide.kids} />
          </>
        )}
        {(category === 'bescherming' || category === 'accessoires') && (
          <Table caption={t.categories.bescherming.label} headers={[h.size, h.height, h.headCircumference]} rows={t.sizeGuide.protection} />
        )}
        <p className="text-sm text-ink-400">{t.sizeGuide.note}</p>
      </div>
    </Dialog>
  );
}
