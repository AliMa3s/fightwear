'use client';

import { useState } from 'react';
import { ConfirmDialog } from '@/components/ui/dialog';
import { ArrowRightIcon } from '@/components/ui/icons';
import { useToast } from '@/components/ui/toast';
import { nextStatus, statusOptions } from '@/lib/admin-helpers';
import { updateOrderStatus } from '@/lib/data/orders';
import { t } from '@/lib/i18n';
import type { Order, OrderStatus } from '@/lib/types';
import { cn } from '@/lib/utils';

/** Change an order's status, asking for confirmation before cancelling. */
export function useOrderStatusChange() {
  const toast = useToast();
  const [pendingCancel, setPendingCancel] = useState<Order | null>(null);
  const [busy, setBusy] = useState(false);

  const apply = async (order: Order, status: OrderStatus) => {
    setBusy(true);
    try {
      await updateOrderStatus(order.id, status);
      toast({ title: t.admin.orders.statusChanged(order.number, t.statuses[status]) });
    } catch {
      toast({ tone: 'error', title: t.checkout.errors.generic });
    }
    setBusy(false);
  };

  const change = (order: Order, status: OrderStatus) => {
    if (status === order.status) return;
    if (status === 'geannuleerd') setPendingCancel(order);
    else void apply(order, status);
  };

  const dialog = (
    <ConfirmDialog
      open={!!pendingCancel}
      onClose={() => setPendingCancel(null)}
      onConfirm={async () => {
        if (pendingCancel) await apply(pendingCancel, 'geannuleerd');
        setPendingCancel(null);
      }}
      title={t.admin.orders.cancelTitle}
      text={t.admin.orders.cancelText}
      confirmLabel={t.admin.orders.cancelConfirm}
      busy={busy}
    />
  );

  return { change, busy, dialog };
}

export function NextStatusButton({
  order,
  onChange,
  disabled,
  className,
}: {
  order: Order;
  onChange: (order: Order, status: OrderStatus) => void;
  disabled?: boolean;
  className?: string;
}) {
  const next = nextStatus(order);
  if (!next) return null;
  const label = t.admin.orders.nextAction[next as keyof typeof t.admin.orders.nextAction];
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => onChange(order, next)}
      className={cn(
        'inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-4 text-[15px] font-semibold text-accent-fg transition-[background-color,transform] hover:bg-accent-hover active:scale-[0.98] disabled:opacity-50',
        className,
      )}
    >
      {label}
      <ArrowRightIcon size={18} />
    </button>
  );
}

export function StatusSelect({
  order,
  onChange,
  disabled,
  className,
}: {
  order: Order;
  onChange: (order: Order, status: OrderStatus) => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <label className={cn('relative block', className)}>
      <span className="sr-only">
        {t.admin.orders.changeStatus} — {order.number}
      </span>
      <select
        value={order.status}
        disabled={disabled}
        onChange={(event) => onChange(order, event.target.value as OrderStatus)}
        className="h-12 w-full appearance-none rounded-xl border border-ink-700 bg-ink-850 pl-4 pr-10 text-[15px] font-medium text-ink-100 transition-colors hover:border-ink-500 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15"
      >
        {statusOptions(order).map((status) => (
          <option key={status} value={status}>
            {t.statuses[status]}
          </option>
        ))}
      </select>
      <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute right-3.5 top-1/2 size-[18px] -translate-y-1/2 text-ink-400" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
        <path d="m6 9.5 6 6 6-6" />
      </svg>
    </label>
  );
}
