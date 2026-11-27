import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';

/** Geometry of the mark (viewBox 0 0 40 40), shared with the favicon. */
export const LOGO_F_PATH = 'M3.5 35 11 5h24.5l-1.75 7H16.25l-1.125 4.5H28.5L26.875 23H13.5l-3 12z';
export const LOGO_SPARK_PATH = 'M31 16.5h5.5l-1.625 6.5H29.375z';

/**
 * Original FAST Gear mark: a forward-leaning "F" whose middle bar breaks
 * into an accent-colored speed spark — motion and punch.
 */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true" focusable="false">
      <path d={LOGO_F_PATH} fill="currentColor" />
      <path d={LOGO_SPARK_PATH} fill="var(--accent)" />
    </svg>
  );
}

/** Text-based wordmark; name and colors come from config/site.ts. */
export function Logo({
  className,
  markClassName,
  textClassName,
  compact = false,
}: {
  className?: string;
  markClassName?: string;
  textClassName?: string;
  compact?: boolean;
}) {
  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <LogoMark className={cn('size-7 shrink-0 text-ink-50', markClassName)} />
      {!compact && (
        <span
          aria-hidden="true"
          className={cn(
            'flex items-baseline whitespace-nowrap font-[family-name:var(--font-display-italic)] text-[1.55rem] font-extrabold uppercase italic leading-none',
            textClassName,
          )}
        >
          <span className="text-ink-50">{siteConfig.logoText.primary}</span>
          <span className="ml-[0.16em] text-accent">{siteConfig.logoText.secondary}</span>
        </span>
      )}
      <span className="sr-only">{siteConfig.name}</span>
    </span>
  );
}
