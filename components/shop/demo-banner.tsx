import { InfoIcon } from '@/components/ui/icons';
import { t } from '@/lib/i18n';

/** Small but visible notice that this is a demo with browser-only data. */
export function DemoBanner() {
  return (
    <div className="relative z-50 border-b border-white/[0.06] bg-ink-900 text-ink-300">
      <p className="wrap flex min-h-8 items-center justify-center gap-2 py-1 text-center text-[12.5px] leading-tight">
        <InfoIcon size={14} className="shrink-0 text-accent" />
        <span>{t.demo.banner}</span>
      </p>
    </div>
  );
}
