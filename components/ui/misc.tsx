import type { ReactNode } from 'react';
import { t } from '@/lib/i18n';
import type { CustomerType, OrderStatus, PaymentMethod, ProductBadge as Badge } from '@/lib/types';
import { cn } from '@/lib/utils';

export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cn('skeleton rounded-md', className)} />;
}

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  text?: ReactNode;
  action?: ReactNode;
  className?: string;
  compact?: boolean;
}

export function EmptyState({ icon, title, text, action, className, compact }: EmptyStateProps) {
  return (
    <div className={cn('flex flex-col items-center text-center', compact ? 'py-10' : 'py-16 sm:py-20', className)}>
      <div className="relative mb-6">
        <div aria-hidden="true" className="absolute inset-0 -z-10 scale-150 rounded-full bg-accent/10 blur-2xl" />
        <div className="flex size-20 items-center justify-center rounded-full border border-ink-700 bg-ink-900 text-accent-ink [&_svg]:size-9">
          {icon}
        </div>
      </div>
      <h2 className="heading text-3xl text-ink-50 sm:text-4xl">{title}</h2>
      {text && <p className="mt-3 max-w-md text-[15px] leading-relaxed text-ink-400">{text}</p>}
      {action && <div className="mt-7 flex flex-wrap justify-center gap-3">{action}</div>}
    </div>
  );
}

/** Slanted product label ("Nieuw" / "Sale"). */
export function ProductBadge({ badge, className }: { badge: Badge; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-6 -skew-x-12 items-center px-2.5 shadow-sm',
        badge === 'nieuw' ? 'bg-accent text-accent-fg' : 'bg-ink-50 text-ink-950',
        className,
      )}
    >
      <span className="skew-x-12 font-display text-[13px] font-extrabold uppercase tracking-[0.08em]">{t.badges[badge]}</span>
    </span>
  );
}

const STATUS_STYLES: Record<OrderStatus, string> = {
  betaald: 'bg-info/12 text-info ring-info/30',
  klaar: 'bg-warning/12 text-warning ring-warning/30',
  verzonden: 'bg-accent/12 text-accent-ink ring-accent/30',
  afgehaald: 'bg-success/12 text-success ring-success/30',
  geannuleerd: 'bg-ink-700/60 text-ink-300 ring-ink-600',
};

export function StatusPill({ status, className }: { status: OrderStatus; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-full px-3 text-[13px] font-semibold ring-1 ring-inset',
        STATUS_STYLES[status],
        className,
      )}
    >
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {t.statuses[status]}
    </span>
  );
}

const TYPE_STYLES: Record<CustomerType, string> = {
  klant: 'bg-ink-800 text-ink-200 ring-ink-600',
  abonnee: 'bg-accent/12 text-accent-ink ring-accent/35',
  personeel: 'bg-info/12 text-info ring-info/30',
};

export function CustomerTypeBadge({ type, className }: { type: CustomerType; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-7 items-center whitespace-nowrap rounded-full px-3 text-[13px] font-semibold ring-1 ring-inset',
        TYPE_STYLES[type],
        className,
      )}
    >
      {t.customerTypes[type]}
    </span>
  );
}

/** Plain text payment badge (no licensed logos). */
export function MethodBadge({ method, className }: { method: PaymentMethod; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex h-7 items-center rounded-md border px-2.5 text-[12px] font-bold uppercase tracking-[0.08em]',
        method === 'bancontact' ? 'border-bancontact/45 text-bancontact' : 'border-wero/45 text-wero',
        className,
      )}
    >
      {t.methods[method].label}
    </span>
  );
}

/** Short slanted accent bar under a section title; grows in while scrolling (grow-line). */
export function AccentLine({ className }: { className?: string }) {
  return <span aria-hidden="true" className={cn('grow-line block h-1 w-14 -skew-x-[24deg] bg-accent', className)} />;
}

export function SectionHeading({
  eyebrow,
  title,
  action,
  text,
  className,
}: {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
  text?: string;
  className?: string;
}) {
  return (
    <div className={cn('mb-6 flex items-end justify-between gap-4 sm:mb-8', className)}>
      {/* The title rises from behind a mask, the accent line grows, the rest fades in. */}
      <div className="min-w-0">
        {eyebrow && <p className="reveal eyebrow mb-2 text-accent-ink">{eyebrow}</p>}
        <h2 className="heading text-4xl text-ink-50 sm:text-5xl">
          <span className="mask-line">
            <span className="mask-inner">{title}</span>
          </span>
        </h2>
        <AccentLine className="mt-3" />
        {text && <p className="reveal mt-3 max-w-xl text-[15px] text-ink-400">{text}</p>}
      </div>
      {action && <div className="reveal-right shrink-0">{action}</div>}
    </div>
  );
}
