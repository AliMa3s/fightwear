'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState } from 'react';
import { LogoMark } from '@/components/logo';
import { CheckCircleIcon, InfoIcon, LockIcon, XCircleIcon } from '@/components/ui/icons';
import { siteConfig } from '@/config/site';
import { formatPrice } from '@/lib/format';
import { t } from '@/lib/i18n';
import { getPayment, handlePaymentResult, type FinalPaymentStatus, type PaymentRecord } from '@/lib/payments';
import { routes } from '@/lib/routes';
import { cn } from '@/lib/utils';

/**
 * Stand-in for the payment provider's hosted checkout page.
 * With Mollie, the customer lands on Mollie's page instead and returns via a redirect URL.
 */
export function PaymentView() {
  const id = useSearchParams().get('id');
  const router = useRouter();
  const [state, setState] = useState<{ id: string | null; payment: PaymentRecord | null } | null>(null);
  const [processing, setProcessing] = useState<FinalPaymentStatus | null>(null);

  useEffect(() => {
    let active = true;
    (id ? getPayment(id) : Promise.resolve(null)).then((payment) => {
      if (active) setState({ id, payment });
    });
    return () => {
      active = false;
    };
  }, [id]);

  const finish = async (outcome?: FinalPaymentStatus) => {
    if (!id) return;
    setProcessing(outcome ?? 'paid');
    try {
      const result = await handlePaymentResult(id, outcome);
      router.replace(result.redirectUrl);
    } catch {
      setProcessing(null);
    }
  };

  const loaded = state && state.id === id;
  const payment = loaded ? state.payment : null;

  return (
    // The provider page has its own fixed light look; dark tokens keep "ink-950" near-black here.
    <div data-theme="dark">
    <div className="flex min-h-dvh flex-col bg-[#efefec] text-ink-950 [color-scheme:light]">
      <header className="border-b border-black/[0.07] bg-white">
        <div className="mx-auto flex h-14 max-w-lg items-center justify-between px-5">
          <span className="flex items-center gap-2 text-[15px] font-semibold">
            <LockIcon size={18} className="text-ink-500" />
            {t.payment.pageTitle}
          </span>
          <span className="rounded-full bg-warning/20 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-[#8a5a00]">Demo</span>
        </div>
      </header>

      <main className="flex flex-1 items-start justify-center px-4 py-8 sm:items-center sm:py-12">
        <div className="w-full max-w-lg">
          {!loaded ? (
            <div className="h-[28rem] animate-pulse rounded-2xl bg-white/70" aria-hidden="true" />
          ) : !payment ? (
            <div className="rounded-2xl bg-white p-8 text-center shadow-xl shadow-black/5">
              <XCircleIcon size={40} className="mx-auto text-ink-400" />
              <h1 className="mt-4 text-xl font-bold">{t.payment.notFoundTitle}</h1>
              <p className="mt-2 text-[15px] text-ink-500">{t.payment.notFoundText}</p>
              <Link href={routes.cart} className="mt-6 inline-flex min-h-12 items-center rounded-xl bg-ink-950 px-5 font-semibold text-white">
                {t.payment.backToCart}
              </Link>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl bg-white shadow-xl shadow-black/5">
              <div className="border-b border-black/[0.06] px-6 pb-6 pt-7 sm:px-8">
                <p className="text-[13px] font-semibold uppercase tracking-wider text-ink-500">{t.payment.eyebrow}</p>
                <div className="mt-4 flex items-center gap-3">
                  <span className="flex size-11 items-center justify-center rounded-xl bg-ink-950">
                    <LogoMark className="size-7 text-white" />
                  </span>
                  <div>
                    <p className="text-sm text-ink-500">{t.payment.merchant}</p>
                    <p className="font-semibold">{siteConfig.name}</p>
                  </div>
                </div>
                <p className="mt-6 text-sm text-ink-500">{t.payment.amount}</p>
                <p className="mt-1 text-[2.75rem] font-bold leading-none tracking-tight tabular">{formatPrice(payment.amount)}</p>
                <dl className="mt-6 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <dt className="text-ink-500">{t.payment.method}</dt>
                    <dd className="mt-1">
                      <span
                        className={cn(
                          'inline-flex h-7 items-center rounded-md px-2.5 text-[12px] font-bold uppercase tracking-[0.08em] text-white',
                          payment.method === 'bancontact' ? 'bg-[#1f5fa8]' : 'bg-[#2b2b2b]',
                        )}
                      >
                        {t.methods[payment.method].label}
                      </span>
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-500">{t.payment.reference}</dt>
                    <dd className="mt-1 font-mono text-[13px] font-semibold">{payment.id}</dd>
                  </div>
                </dl>
              </div>

              <div className="px-6 py-6 sm:px-8">
                {payment.status !== 'open' ? (
                  <>
                    <p className="text-[15px] text-ink-600">{t.payment.alreadyDone}</p>
                    <button
                      type="button"
                      onClick={() => void finish()}
                      className="mt-4 min-h-12 w-full rounded-xl bg-ink-950 px-5 font-semibold text-white"
                    >
                      {t.order.continueShopping}
                    </button>
                  </>
                ) : (
                  <>
                    <p className="text-[15px] font-medium text-ink-700">{t.payment.choose}</p>
                    <div className="mt-4 flex flex-col gap-3">
                      <PayButton
                        tone="success"
                        busy={processing === 'paid'}
                        disabled={!!processing}
                        onClick={() => void finish('paid')}
                        icon={<CheckCircleIcon size={20} />}
                      >
                        {t.payment.success}
                      </PayButton>
                      <PayButton
                        tone="danger"
                        busy={processing === 'failed'}
                        disabled={!!processing}
                        onClick={() => void finish('failed')}
                        icon={<XCircleIcon size={20} />}
                      >
                        {t.payment.failed}
                      </PayButton>
                      <PayButton tone="neutral" busy={processing === 'canceled'} disabled={!!processing} onClick={() => void finish('canceled')}>
                        {t.payment.canceled}
                      </PayButton>
                    </div>
                    {processing && (
                      <p className="mt-4 text-center text-sm text-ink-500" role="status">
                        {t.payment.processing}
                      </p>
                    )}
                  </>
                )}
              </div>
            </div>
          )}
          <p className="mx-auto mt-5 flex max-w-md items-start gap-2 text-[13px] leading-relaxed text-ink-500">
            <InfoIcon size={16} className="mt-0.5 shrink-0" />
            {t.payment.note}
          </p>
        </div>
      </main>
    </div>
    </div>
  );
}

function PayButton({
  tone,
  busy,
  disabled,
  onClick,
  icon,
  children,
}: {
  tone: 'success' | 'danger' | 'neutral';
  busy: boolean;
  disabled: boolean;
  onClick: () => void;
  icon?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex min-h-14 w-full items-center justify-center gap-2 rounded-xl px-5 text-base font-semibold transition-[background-color,opacity,transform] active:scale-[0.98] disabled:opacity-50',
        tone === 'success' && 'bg-[#13854e] text-white hover:bg-[#0f7444]',
        tone === 'danger' && 'border border-[#d23b3b]/40 bg-[#d23b3b]/[0.06] text-[#b52a2a] hover:bg-[#d23b3b]/10',
        tone === 'neutral' && 'bg-black/[0.05] text-ink-700 hover:bg-black/[0.08]',
      )}
    >
      {busy ? <span className="size-5 animate-spin rounded-full border-2 border-current border-r-transparent" aria-hidden="true" /> : icon}
      {children}
    </button>
  );
}
