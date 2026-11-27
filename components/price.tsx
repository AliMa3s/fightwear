import { formatPrice } from '@/lib/format';
import { t } from '@/lib/i18n';
import type { PriceInfo } from '@/lib/pricing';
import { cn } from '@/lib/utils';

const SIZES = {
  sm: 'text-lg',
  md: 'text-xl',
  lg: 'text-[2rem] sm:text-[2.25rem]',
};

export function PriceLabel({ label, className }: { label: string; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 items-center rounded-full bg-accent-soft px-2.5 text-[12px] font-semibold text-accent-ink ring-1 ring-inset ring-accent-line',
        className,
      )}
    >
      {label}
    </span>
  );
}

export function Price({
  info,
  size = 'md',
  showLabel = true,
  className,
}: {
  info: PriceInfo;
  size?: keyof typeof SIZES;
  showLabel?: boolean;
  className?: string;
}) {
  return (
    <div className={cn('flex flex-wrap items-center gap-x-2 gap-y-1', className)}>
      <span className={cn('font-display font-bold leading-none tabular', SIZES[size], info.discounted ? 'text-accent-ink' : 'text-ink-50')}>
        {info.discounted && info.label && <span className="sr-only">{info.label}: </span>}
        {formatPrice(info.price)}
      </span>
      {info.discounted && (
        <span className={cn('text-ink-400 line-through decoration-ink-400/70 tabular', size === 'lg' ? 'text-lg' : 'text-sm')}>
          <span className="sr-only">{t.prices.normalPrice}: </span>
          {formatPrice(info.normalPrice)}
        </span>
      )}
      {info.discounted && showLabel && info.label && <PriceLabel label={info.label} />}
    </div>
  );
}
