'use client';

import { useMemo, useState } from 'react';
import { SearchIcon, UsersIcon } from '@/components/ui/icons';
import { CustomerTypeBadge, EmptyState, Skeleton } from '@/components/ui/misc';
import { useToast } from '@/components/ui/toast';
import { setCustomerType } from '@/lib/data/users';
import { formatDate } from '@/lib/format';
import { useOrders, useUsers } from '@/lib/hooks/use-data';
import { t } from '@/lib/i18n';
import type { CustomerType, User } from '@/lib/types';
import { cn, matchesSearch } from '@/lib/utils';
import { AdminPageHeader } from './admin-shell';

const TYPES: CustomerType[] = ['klant', 'abonnee', 'personeel'];

export function CustomerList() {
  const { users, loading } = useUsers();
  const { orders } = useOrders();
  const toast = useToast();
  const [query, setQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<CustomerType | null>(null);

  const orderCounts = useMemo(() => {
    const map = new Map<string, number>();
    orders.forEach((o) => map.set(o.customer.userId, (map.get(o.customer.userId) ?? 0) + 1));
    return map;
  }, [orders]);

  const filtered = users.filter(
    (u) =>
      (!typeFilter || u.customerType === typeFilter) &&
      (!query.trim() || matchesSearch(`${u.name} ${u.email} ${u.childName} ${u.phone}`, query)),
  );
  const count = (type: CustomerType) => users.filter((u) => u.customerType === type).length;

  const changeType = async (user: User, type: CustomerType) => {
    await setCustomerType(user.id, type);
    toast({ title: t.admin.customers.typeChanged(user.name, t.customerTypes[type]) });
  };

  return (
    <div>
      <AdminPageHeader title={t.admin.customers.title} intro={t.admin.customers.intro} />

      <div className="relative">
        <label htmlFor="admin-customer-search" className="sr-only">
          {t.admin.customers.search}
        </label>
        <SearchIcon size={18} className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-400" />
        <input
          id="admin-customer-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.admin.customers.search}
          className="h-12 w-full rounded-xl border border-ink-700 bg-ink-900 pl-11 pr-4 text-base text-ink-50 placeholder:text-ink-500 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15"
        />
      </div>
      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0">
        {[null, ...TYPES].map((type) => {
          const active = typeFilter === type;
          return (
            <button
              key={type ?? 'all'}
              type="button"
              aria-pressed={active}
              onClick={() => setTypeFilter(type)}
              className={cn(
                'inline-flex min-h-11 shrink-0 items-center gap-2 rounded-full border px-4 text-[15px] font-medium transition-colors',
                active ? 'border-ink-50 bg-ink-50 text-ink-950' : 'border-ink-700 text-ink-200 hover:border-ink-500',
              )}
            >
              {type ? t.customerTypes[type] : t.admin.products.all}
              <span className={cn('text-sm', active ? 'text-ink-600' : 'text-ink-500')}>{type ? count(type) : users.length}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        {loading ? (
          <div className="flex flex-col gap-3">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-28 rounded-2xl" />
            ))}
          </div>
        ) : users.length === 0 ? (
          <EmptyState icon={<UsersIcon />} title={t.admin.customers.emptyTitle} text={t.admin.customers.emptyText} />
        ) : filtered.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-ink-700 p-8 text-center text-[15px] text-ink-400">{t.admin.customers.noResults}</p>
        ) : (
          <ul className="flex flex-col gap-3">
            {filtered.map((user) => (
              <li key={user.id} className="flex flex-col gap-4 rounded-2xl border border-ink-800 bg-ink-900 p-4 sm:flex-row sm:items-center sm:p-5">
                <div className="flex min-w-0 flex-1 items-start gap-3">
                  <span
                    aria-hidden="true"
                    className={cn(
                      'flex size-11 shrink-0 items-center justify-center rounded-full bg-ink-800 text-sm font-bold text-ink-100 ring-2',
                      user.customerType === 'klant' ? 'ring-ink-700' : user.customerType === 'abonnee' ? 'ring-accent' : 'ring-info',
                    )}
                  >
                    {user.name
                      .split(/\s+/)
                      .slice(0, 2)
                      .map((p) => p[0]?.toUpperCase())
                      .join('')}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-[17px] font-semibold text-ink-50">{user.name}</p>
                      <CustomerTypeBadge type={user.customerType} className="h-6 text-[12px]" />
                    </div>
                    <p className="mt-0.5 truncate text-[15px] text-ink-300">{user.email}</p>
                    {user.childName && <p className="text-sm text-ink-400">{user.childName}</p>}
                    <p className="mt-1 text-[13px] text-ink-500">
                      {t.admin.customers.orders(orderCounts.get(user.id) ?? 0)} · {t.admin.customers.since(formatDate(user.createdAt))}
                      {user.phone ? ` · ${user.phone}` : ''}
                    </p>
                  </div>
                </div>
                <label className="block sm:w-56">
                  <span className="mb-1.5 block text-sm font-medium text-ink-300">{t.admin.customers.type}</span>
                  <span className="relative block">
                    <select
                      value={user.customerType}
                      onChange={(e) => void changeType(user, e.target.value as CustomerType)}
                      aria-label={t.admin.customers.typeFor(user.name)}
                      className="h-12 w-full appearance-none rounded-xl border border-ink-700 bg-ink-850 pl-4 pr-10 text-[15px] font-semibold text-ink-50 transition-colors hover:border-ink-500 focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15"
                    >
                      {TYPES.map((type) => (
                        <option key={type} value={type}>
                          {t.customerTypes[type]}
                        </option>
                      ))}
                    </select>
                    <svg aria-hidden="true" viewBox="0 0 24 24" className="pointer-events-none absolute right-3.5 top-1/2 size-[18px] -translate-y-1/2 text-ink-400" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m6 9.5 6 6 6-6" />
                    </svg>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
