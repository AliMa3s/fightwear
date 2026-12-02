import type { ReactNode } from 'react';
import { AlertIcon } from '@/components/ui/icons';
import { t } from '@/lib/i18n';

/** `draft`: show the "voorlopige tekst" notice (off for pages the shop edits in Beheer). */
export function LegalPage({ title, draft = true, children }: { title: string; draft?: boolean; children: ReactNode }) {
  return (
    <div className="wrap max-w-3xl pt-10 sm:pt-14">
      <h1 className="heading text-[3rem] text-ink-50 sm:text-7xl">{title}</h1>
      {draft && <p className="mt-3 text-sm text-ink-500">{t.legal.updated}</p>}
      {draft && (
      <p className="mt-6 flex items-start gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4 text-[15px] font-medium text-warning">
        <AlertIcon size={20} className="mt-0.5 shrink-0" />
        {t.legal.todo}
      </p>
      )}
      <div className="mt-10 flex flex-col gap-9 text-[15px] leading-relaxed text-ink-300 sm:text-base [&_:is(p,li)_a]:font-medium [&_:is(p,li)_a]:text-ink-50 [&_:is(p,li)_a]:underline [&_:is(p,li)_a]:decoration-accent [&_:is(p,li)_a]:underline-offset-4 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:uppercase [&_h2]:tracking-[0.03em] [&_h2]:text-ink-50 [&_li]:mt-1.5 [&_p+p]:mt-3 [&_strong]:text-ink-100 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </div>
    </div>
  );
}

export function LegalSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section>
      <h2>{title}</h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}
