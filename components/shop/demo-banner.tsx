import { InfoIcon } from '@/components/ui/icons';
import { t } from '@/lib/i18n';

/** Small but visible notice that this is a demo with browser-only data. */
export function DemoBanner() {
  return (
    <div className="relative z-50 border-b border-ink-50/[0.06] bg-ink-900 text-ink-300">
      <p className="wrap flex min-h-8 items-center justify-center gap-1.5 py-1 text-center text-[11.5px] leading-tight tracking-[-0.005em] sm:gap-2 sm:text-[12.5px]">
        <InfoIcon size={13} className="shrink-0 text-accent-ink" />
        <span>{t.demo.banner}</span>
      </p>
    </div>
  );
}
