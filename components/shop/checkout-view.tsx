'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { ProductImage } from '@/components/product-image';
import { useAuth } from '@/components/providers/auth-provider';
import { useCartLines } from '@/components/providers/cart-provider';
import { Button, ButtonLink } from '@/components/ui/button';
import { Checkbox, RadioCard, TextAreaField, TextField } from '@/components/ui/field';
import { AlertIcon, ArrowLeftIcon, BagIcon, ChevronDownIcon, LockIcon, StoreIcon, TruckIcon } from '@/components/ui/icons';
import { EmptyState, MethodBadge, Skeleton } from '@/components/ui/misc';
import { siteConfig } from '@/config/site';
import type { CartLine, CartTotals } from '@/lib/cart';
import { checkStock } from '@/lib/data/products';
import { formatPrice } from '@/lib/format';
import { useContactInfo } from '@/lib/hooks/use-data';
import { t } from '@/lib/i18n';
import { createPayment } from '@/lib/payments';
import { routes } from '@/lib/routes';
import type { DeliveryMethod, OrderDraft, PaymentMethod, User } from '@/lib/types';
import { cn, isValidEmail } from '@/lib/utils';

export function CheckoutView() {
  const { user, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && !user) router.replace(routes.login(routes.checkout));
  }, [ready, user, router]);

  if (!ready || !user) return <CheckoutSkeleton />;
  return <CheckoutForm key={user.id} user={user} />;
}

type Errors = Partial<Record<'name' | 'email' | 'street' | 'postalCode' | 'city' | 'terms' | 'form', string>>;

const FIELD_ORDER: Array<keyof Errors> = ['name', 'email', 'street', 'postalCode', 'city', 'terms'];

function CheckoutForm({ user }: { user: User }) {
  const { contact: shop } = useContactInfo();
  const router = useRouter();
  const [contact, setContact] = useState({ name: user.name, email: user.email, phone: user.phone, childName: user.childName });
  const [delivery, setDelivery] = useState<DeliveryMethod>('afhalen');
  const [address, setAddress] = useState({ street: '', postalCode: '', city: '' });
  const [method, setMethod] = useState<PaymentMethod>('bancontact');
  const [note, setNote] = useState('');
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const { lines, totals, ready } = useCartLines(delivery);
  const available = lines.filter((line) => line.available);

  if (!ready) return <CheckoutSkeleton />;
  if (available.length === 0 && !submitting) {
    return (
      <div className="wrap">
        <EmptyState
          icon={<BagIcon />}
          title={t.checkout.emptyTitle}
          text={t.checkout.emptyText}
          action={<ButtonLink href={routes.shop()}>{t.cart.emptyCta}</ButtonLink>}
        />
      </div>
    );
  }

  const validate = (): Errors => {
    const next: Errors = {};
    if (!contact.name.trim()) next.name = t.checkout.errors.name;
    if (!isValidEmail(contact.email)) next.email = t.checkout.errors.email;
    if (delivery === 'verzending') {
      if (!address.street.trim()) next.street = t.checkout.errors.street;
      if (!/^\d{4}$/.test(address.postalCode.trim())) next.postalCode = t.checkout.errors.postalCode;
      if (!address.city.trim()) next.city = t.checkout.errors.city;
    }
    if (!terms) next.terms = t.checkout.errors.terms;
    return next;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const found = validate();
    setErrors(found);
    const first = FIELD_ORDER.find((key) => found[key]);
    if (first) {
      document.getElementById(`checkout-${first}`)?.focus();
      return;
    }

    setSubmitting(true);
    try {
      const problems = await checkStock(
        available.map((line) => ({ productId: line.item.productId, variantId: line.item.variantId, quantity: line.quantity })),
      );
      if (problems.length) {
        const name = available.find((l) => l.item.productId === problems[0].productId)?.product?.name ?? '';
        setErrors({ form: t.checkout.stockProblem(name) });
        setSubmitting(false);
        return;
      }

      const draft: OrderDraft = {
        customer: {
          userId: user.id,
          name: contact.name.trim(),
          email: contact.email.trim().toLowerCase(),
          phone: contact.phone.trim(),
          childName: contact.childName.trim(),
          customerType: user.customerType,
        },
        lines: available.map((line) => ({
          productId: line.item.productId,
          variantId: line.item.variantId,
          name: line.product!.name,
          variantLabel: line.product!.variantKind === 'geen' ? null : line.variant!.label,
          image: line.product!.images[0] ?? null,
          quantity: line.quantity,
          unitPrice: line.price!.price,
          normalUnitPrice: line.price!.normalPrice,
          priceLabel: line.price!.label,
        })),
        delivery: {
          method: delivery,
          address:
            delivery === 'verzending'
              ? { street: address.street.trim(), postalCode: address.postalCode.trim(), city: address.city.trim() }
              : null,
        },
        paymentMethod: method,
        note: note.trim(),
        subtotal: totals.subtotal,
        shippingCost: totals.shipping,
        total: totals.total,
        vatAmount: totals.vat,
      };

      const { checkoutUrl } = await createPayment(draft);
      if (/^https?:\/\//.test(checkoutUrl)) window.location.assign(checkoutUrl);
      else router.push(checkoutUrl);
    } catch {
      setErrors({ form: t.checkout.errors.generic });
      setSubmitting(false);
    }
  };

  return (
    <div className="wrap pt-6 sm:pt-10">
      <Link href={routes.cart} className="-ml-1 inline-flex min-h-11 items-center gap-2 text-[15px] text-ink-300 hover:text-ink-50">
        <ArrowLeftIcon size={18} /> {t.cart.title}
      </Link>
      <h1 className="heading mt-2 text-[3.25rem] text-ink-50 sm:text-7xl">{t.checkout.title}</h1>

      {/* Mobile summary */}
      <details className="group mt-6 rounded-2xl border border-ink-800 bg-ink-900 lg:hidden">
        <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-3 px-5 text-[15px] font-semibold text-ink-50">
          <span className="flex items-center gap-2">
            <BagIcon size={20} className="text-accent-ink" />
            <span className="group-open:hidden">{t.checkout.showSummary}</span>
            <span className="hidden group-open:inline">{t.checkout.hideSummary}</span>
            <ChevronDownIcon size={18} className="text-ink-400 transition-transform group-open:rotate-180" />
          </span>
          <span className="font-display text-xl font-bold tabular">{formatPrice(totals.total)}</span>
        </summary>
        <div className="border-t border-ink-800 px-5 pb-5">
          <Summary lines={available} totals={totals} />
        </div>
      </details>

      <div className="mt-8 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_25rem] lg:gap-14">
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-10">
          <Step number={1} title={t.checkout.contact} hint={t.checkout.contactHint}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <TextField
                id="checkout-name"
                label={t.checkout.name}
                autoComplete="name"
                value={contact.name}
                onChange={(e) => setContact({ ...contact, name: e.target.value })}
                error={errors.name}
              />
              <TextField
                id="checkout-email"
                type="email"
                inputMode="email"
                label={t.checkout.email}
                autoComplete="email"
                value={contact.email}
                onChange={(e) => setContact({ ...contact, email: e.target.value })}
                error={errors.email}
              />
              <TextField
                id="checkout-phone"
                type="tel"
                inputMode="tel"
                label={t.checkout.phone}
                optional
                autoComplete="tel"
                value={contact.phone}
                onChange={(e) => setContact({ ...contact, phone: e.target.value })}
              />
              <TextField
                id="checkout-child"
                label={t.checkout.childName}
                optional
                value={contact.childName}
                onChange={(e) => setContact({ ...contact, childName: e.target.value })}
                hint={t.checkout.childNameHint}
              />
            </div>
          </Step>

          <Step number={2} title={t.checkout.delivery}>
            <div className="flex flex-col gap-3" role="radiogroup" aria-label={t.checkout.delivery}>
              <RadioCard
                name="delivery"
                value="afhalen"
                checked={delivery === 'afhalen'}
                onChange={() => setDelivery('afhalen')}
                icon={<StoreIcon />}
                title={t.checkout.pickup}
                description={shop.pickupAddress}
                aside={<span className="text-success">{t.checkout.free}</span>}
              />
              <RadioCard
                name="delivery"
                value="verzending"
                checked={delivery === 'verzending'}
                onChange={() => setDelivery('verzending')}
                icon={<TruckIcon />}
                title={t.checkout.shipping}
                description={`${siteConfig.shipping.carrier} · ${siteConfig.shipping.deliveryTime}`}
                aside={formatPrice(siteConfig.shipping.flatRate)}
              />
            </div>
            {delivery === 'afhalen' ? (
              <p className="mt-4 text-sm leading-relaxed text-ink-400">{t.checkout.pickupInfo(shop.pickupHours)}</p>
            ) : (
              <div className="mt-5 grid animate-fade-in gap-4 rounded-xl border border-ink-800 bg-ink-925 p-4 sm:grid-cols-[1fr_8rem_1fr] sm:p-5">
                <TextField
                  id="checkout-street"
                  label={t.checkout.street}
                  autoComplete="street-address"
                  value={address.street}
                  onChange={(e) => setAddress({ ...address, street: e.target.value })}
                  error={errors.street}
                  containerClassName="sm:col-span-3"
                />
                <TextField
                  id="checkout-postalCode"
                  label={t.checkout.postalCode}
                  autoComplete="postal-code"
                  inputMode="numeric"
                  maxLength={4}
                  value={address.postalCode}
                  onChange={(e) => setAddress({ ...address, postalCode: e.target.value.replace(/\D/g, '') })}
                  error={errors.postalCode}
                />
                <TextField
                  id="checkout-city"
                  label={t.checkout.city}
                  autoComplete="address-level2"
                  value={address.city}
                  onChange={(e) => setAddress({ ...address, city: e.target.value })}
                  error={errors.city}
                  containerClassName="sm:col-span-2"
                />
                <p className="text-sm text-ink-400 sm:col-span-3">
                  {t.checkout.country}: {t.checkout.belgium}
                </p>
              </div>
            )}
          </Step>

          <Step number={3} title={t.checkout.payment} hint={t.checkout.paymentHint}>
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2" role="radiogroup" aria-label={t.checkout.payment}>
              {(['bancontact', 'wero'] as PaymentMethod[]).map((m) => (
                <RadioCard
                  key={m}
                  name="payment"
                  value={m}
                  checked={method === m}
                  onChange={() => setMethod(m)}
                  icon={<MethodBadge method={m} />}
                  title={<span className="sr-only">{t.methods[m].label}</span>}
                  description={t.methods[m].text}
                />
              ))}
            </div>
          </Step>

          <div className="flex flex-col gap-5">
            <TextAreaField
              label={t.checkout.note}
              optional
              placeholder={t.checkout.notePlaceholder}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              maxLength={500}
            />
            <Checkbox
              id="checkout-terms"
              checked={terms}
              onChange={(e) => setTerms(e.target.checked)}
              error={errors.terms}
              label={
                <>
                  {t.checkout.acceptTerms}{' '}
                  <Link href={routes.terms} target="_blank" className="font-semibold text-ink-50 underline decoration-accent underline-offset-4">
                    {t.checkout.termsLink}
                  </Link>
                </>
              }
            />
          </div>

          {errors.form && (
            <p role="alert" className="flex items-start gap-2 rounded-xl border border-danger/40 bg-danger/10 p-4 text-[15px] text-danger">
              <AlertIcon size={20} className="mt-0.5 shrink-0" />
              {errors.form}
            </p>
          )}

          <div className="-mt-2">
            <Button type="submit" size="lg" block loading={submitting}>
              {submitting ? t.checkout.redirecting : t.checkout.pay(formatPrice(totals.total))}
            </Button>
            <p className="mt-3 flex items-center justify-center gap-2 text-sm text-ink-400">
              <LockIcon size={16} /> {t.checkout.secure}
            </p>
          </div>
        </form>

        <aside className="hidden lg:block">
          <div className="sticky top-[calc(var(--header-h)+1.5rem)] rounded-2xl border border-ink-800 bg-ink-900 p-6">
            <h2 className="heading text-3xl text-ink-50">{t.checkout.summary}</h2>
            <Summary lines={available} totals={totals} />
          </div>
        </aside>
      </div>
    </div>
  );
}

function Step({ number, title, hint, children }: { number: number; title: string; hint?: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`step-${number}`}>
      <div className="mb-5 flex items-center gap-3">
        <span className="flex size-8 shrink-0 -skew-x-12 items-center justify-center bg-accent font-display text-lg font-extrabold text-accent-fg">
          <span className="skew-x-12">{number}</span>
        </span>
        <div>
          <h2 id={`step-${number}`} className="heading text-[1.75rem] text-ink-50">
            {title}
          </h2>
        </div>
      </div>
      {hint && <p className="-mt-3 mb-5 text-sm text-ink-400">{hint}</p>}
      {children}
    </section>
  );
}

function Summary({ lines, totals }: { lines: CartLine[]; totals: CartTotals }) {
  return (
    <div>
      <ul className="mt-4 flex flex-col gap-4">
        {lines.map((line) => (
          <li key={`${line.item.productId}:${line.item.variantId}`} className="flex items-center gap-3">
            <div className="relative shrink-0">
              <ProductImage image={line.product?.images[0]} sizes="64px" className="size-16 rounded-lg bg-ink-800 object-cover" />
              <span className="absolute -right-1.5 -top-1.5 flex size-6 items-center justify-center rounded-full bg-ink-600 text-xs font-bold text-ink-50 ring-2 ring-ink-900">
                {line.quantity}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-medium text-ink-50">{line.product?.name}</p>
              {line.product?.variantKind !== 'geen' && <p className="text-sm text-ink-400">{line.variant?.label}</p>}
            </div>
            <p className={cn('text-[15px] font-semibold tabular', line.price?.discounted ? 'text-accent-ink' : 'text-ink-50')}>
              {formatPrice(line.lineTotal)}
            </p>
          </li>
        ))}
      </ul>
      <dl className="mt-5 flex flex-col gap-2.5 border-t border-ink-800 pt-4 text-[15px]">
        <div className="flex justify-between">
          <dt className="text-ink-300">{t.cart.subtotal}</dt>
          <dd className="tabular text-ink-100">{formatPrice(totals.subtotal)}</dd>
        </div>
        {totals.savings > 0 && (
          <div className="flex justify-between text-accent-ink">
            <dt>{t.cart.savingsLabel}</dt>
            <dd className="tabular">{formatPrice(totals.savings)}</dd>
          </div>
        )}
        <div className="flex justify-between">
          <dt className="text-ink-300">{t.cart.delivery}</dt>
          <dd className="tabular text-ink-100">{totals.shipping ? formatPrice(totals.shipping) : t.checkout.free}</dd>
        </div>
        <div className="mt-2 flex items-baseline justify-between border-t border-ink-800 pt-4">
          <dt className="font-semibold text-ink-50">{t.cart.total}</dt>
          <dd className="font-display text-3xl font-bold text-ink-50 tabular">{formatPrice(totals.total)}</dd>
        </div>
        <p className="text-right text-sm text-ink-400">{t.checkout.vatIncluded(formatPrice(totals.vat))}</p>
      </dl>
    </div>
  );
}

function CheckoutSkeleton() {
  return (
    <div className="wrap pt-6 sm:pt-10" aria-hidden="true">
      <Skeleton className="h-4 w-28" />
      <Skeleton className="mt-4 h-14 w-64" />
      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[1fr_25rem]">
        <div className="flex flex-col gap-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="mt-6 h-8 w-40" />
          <Skeleton className="h-16 w-full rounded-xl" />
          <Skeleton className="h-16 w-full rounded-xl" />
        </div>
        <Skeleton className="hidden h-96 rounded-2xl lg:block" />
      </div>
    </div>
  );
}
