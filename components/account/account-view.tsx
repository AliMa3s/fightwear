'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '@/components/providers/auth-provider';
import { OrderProgress } from '@/components/shop/order-result';
import { OrderLines } from '@/components/shop/order-summary';
import { Button, ButtonLink } from '@/components/ui/button';
import { TextField } from '@/components/ui/field';
import { ChevronDownIcon, InfoIcon, LogoutIcon, PackageIcon, StoreIcon, TruckIcon } from '@/components/ui/icons';
import { CustomerTypeBadge, EmptyState, Skeleton, StatusPill } from '@/components/ui/misc';
import { useToast } from '@/components/ui/toast';
import { AuthError } from '@/lib/data/users';
import { formatDate, formatPrice, formatShortDate } from '@/lib/format';
import { useUserOrders } from '@/lib/hooks/use-data';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import type { Order, User } from '@/lib/types';
import { isValidEmail } from '@/lib/utils';

export function AccountView() {
  const { user, ready } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (ready && !user) router.replace(routes.login(routes.account));
  }, [ready, user, router]);

  if (!ready || !user) {
    return (
      <div className="wrap pt-10" aria-hidden="true">
        <Skeleton className="h-14 w-72" />
        <Skeleton className="mt-4 h-6 w-40" />
        <div className="mt-10 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_24rem]">
          <Skeleton className="h-72 rounded-2xl" />
          <Skeleton className="h-96 rounded-2xl" />
        </div>
      </div>
    );
  }
  return <AccountContent user={user} />;
}

function AccountContent({ user }: { user: User }) {
  const { logout } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const { orders, loading } = useUserOrders(user.id);

  return (
    <div className="wrap pt-8 sm:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-accent-ink">{t.account.title}</p>
          <h1 className="heading mt-2 text-[3rem] text-ink-50 sm:text-7xl">{t.account.hello(user.name.split(' ')[0])}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-ink-400">
            <CustomerTypeBadge type={user.customerType} />
            <span>{t.account.memberSince(formatDate(user.createdAt))}</span>
          </div>
        </div>
        <Button
          variant="outline"
          font="body"
          icon={<LogoutIcon size={18} />}
          onClick={async () => {
            await logout();
            toast({ tone: 'info', title: t.auth.loggedOut });
            router.push(routes.home);
          }}
        >
          {t.account.logout}
        </Button>
      </div>

      <div className="mt-6 flex items-start gap-3 rounded-xl border border-ink-800 bg-ink-900 p-4 text-[15px] text-ink-300">
        <InfoIcon size={20} className="mt-0.5 shrink-0 text-accent-ink" />
        <p>
          {t.account.typeInfo[user.customerType]} <span className="text-ink-500">{t.account.typeSetByClub}</span>
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_24rem] lg:gap-12">
        <section aria-labelledby="orders-title">
          <h2 id="orders-title" className="heading text-4xl text-ink-50">
            {t.account.orders}
          </h2>
          <div className="mt-5">
            {loading ? (
              <div className="flex flex-col gap-3">
                {[0, 1].map((i) => (
                  <Skeleton key={i} className="h-24 rounded-2xl" />
                ))}
              </div>
            ) : orders.length === 0 ? (
              <div className="rounded-2xl border border-ink-800 bg-ink-900">
                <EmptyState
                  compact
                  icon={<PackageIcon />}
                  title={t.account.ordersEmptyTitle}
                  text={t.account.ordersEmptyText}
                  action={<ButtonLink href={routes.shop()}>{t.account.ordersEmptyCta}</ButtonLink>}
                />
              </div>
            ) : (
              <ul className="flex flex-col gap-3">
                {orders.map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </ul>
            )}
          </div>
        </section>

        <ProfileForm user={user} />
      </div>
    </div>
  );
}

function OrderCard({ order }: { order: Order }) {
  const [open, setOpen] = useState(false);
  const count = order.lines.reduce((sum, line) => sum + line.quantity, 0);
  return (
    <li className="overflow-hidden rounded-2xl border border-ink-800 bg-ink-900">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full flex-wrap items-center gap-x-4 gap-y-3 p-4 text-left transition-colors hover:bg-ink-50/[0.02] sm:p-5"
      >
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-ink-50">{order.number}</p>
          <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-ink-400">
            <span>{formatShortDate(order.createdAt)}</span>
            <span aria-hidden="true">·</span>
            <span className="inline-flex items-center gap-1">
              {order.delivery.method === 'afhalen' ? <StoreIcon size={14} /> : <TruckIcon size={14} />}
              {t.delivery[order.delivery.method]}
            </span>
            <span aria-hidden="true">·</span>
            <span>{t.common.items(count)}</span>
          </p>
        </div>
        <StatusPill status={order.status} />
        <span className="font-display text-xl font-bold text-ink-50 tabular">{formatPrice(order.total)}</span>
        <ChevronDownIcon size={20} className={`text-ink-400 transition-transform ${open ? 'rotate-180' : ''}`} />
        <span className="sr-only">{open ? t.account.hideDetails : t.account.orderDetails}</span>
      </button>
      {open && (
        <div className="animate-fade-in border-t border-ink-800 p-4 sm:p-5">
          <div className="mb-6 rounded-xl bg-ink-925 p-4">
            <OrderProgress order={order} />
          </div>
          <OrderLines order={order} />
        </div>
      )}
    </li>
  );
}

function ProfileForm({ user }: { user: User }) {
  const { updateProfile } = useAuth();
  const toast = useToast();
  const [form, setForm] = useState({ name: user.name, email: user.email, phone: user.phone, childName: user.childName });
  const [errors, setErrors] = useState<Partial<Record<'name' | 'email', string>>>({});
  const [saving, setSaving] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const next: typeof errors = {};
    if (!form.name.trim()) next.name = t.auth.errors.name;
    if (!isValidEmail(form.email)) next.email = t.auth.errors.email;
    setErrors(next);
    if (Object.keys(next).length) return;
    setSaving(true);
    try {
      await updateProfile(form);
      toast({ title: t.account.saved });
    } catch (error) {
      if (error instanceof AuthError && error.code === 'email_taken') setErrors({ email: t.auth.errors.emailTaken });
      else toast({ tone: 'error', title: t.auth.errors.generic });
    }
    setSaving(false);
  };

  return (
    <section aria-labelledby="profile-title" className="lg:sticky lg:top-[calc(var(--header-h)+1.5rem)] lg:self-start">
      <form onSubmit={submit} noValidate className="rounded-2xl border border-ink-800 bg-ink-900 p-5 sm:p-6">
        <h2 id="profile-title" className="heading text-3xl text-ink-50">
          {t.account.profile}
        </h2>
        <div className="mt-5 flex flex-col gap-4">
          <TextField label={t.account.name} autoComplete="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} error={errors.name} />
          <TextField
            label={t.account.email}
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            error={errors.email}
          />
          <TextField
            label={t.account.phone}
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            optional
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <TextField
            label={t.account.childName}
            optional
            value={form.childName}
            onChange={(e) => setForm({ ...form, childName: e.target.value })}
            hint={t.account.childNameHint}
          />
          <Button type="submit" font="body" variant="secondary" loading={saving} block>
            {t.common.save}
          </Button>
        </div>
      </form>
    </section>
  );
}
