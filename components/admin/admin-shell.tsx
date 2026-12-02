'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState, type FormEvent, type ReactNode } from 'react';
import { Logo, LogoMark } from '@/components/logo';
import { Button } from '@/components/ui/button';
import { TextField } from '@/components/ui/field';
import { ThemeToggle } from '@/components/ui/theme-switch';
import { AlertIcon, ExternalIcon, GridIcon, InfoIcon, LogoutIcon, MailIcon, PackageIcon, RulerIcon, TagIcon, UsersIcon } from '@/components/ui/icons';
import { useToast } from '@/components/ui/toast';
import { siteConfig } from '@/config/site';
import { adminLogin, adminLogout, isAdminLoggedIn } from '@/lib/data/admin';
import { useDataVersion } from '@/lib/hooks/use-data';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import { cn } from '@/lib/utils';

const NAV = [
  // `short`: label in the phone bottom bar, where six items share the width.
  { href: routes.admin.home, label: t.admin.nav.dashboard, short: t.admin.navShort.dashboard, icon: GridIcon, exact: true },
  { href: routes.admin.products, label: t.admin.nav.products, short: t.admin.navShort.products, icon: TagIcon },
  { href: routes.admin.orders, label: t.admin.nav.orders, short: t.admin.navShort.orders, icon: PackageIcon },
  { href: routes.admin.customers, label: t.admin.nav.customers, short: t.admin.navShort.customers, icon: UsersIcon },
  { href: routes.admin.sizeTables, label: t.admin.nav.sizeTables, short: t.admin.navShort.sizeTables, icon: RulerIcon },
  { href: routes.admin.contact, label: t.admin.nav.contact, short: t.admin.navShort.contact, icon: MailIcon },
];

export function AdminShell({ children }: { children: ReactNode }) {
  const version = useDataVersion('admin');
  const [loggedIn, setLoggedIn] = useState<boolean | null>(null);

  useEffect(() => {
    let active = true;
    isAdminLoggedIn().then((value) => {
      if (active) setLoggedIn(value);
    });
    return () => {
      active = false;
    };
  }, [version]);

  if (loggedIn === null) {
    return (
      <div className="flex min-h-dvh items-center justify-center" aria-hidden="true">
        <LogoMark className="size-12 animate-pulse text-ink-700" />
      </div>
    );
  }
  if (!loggedIn) return <AdminLogin onLoggedIn={() => setLoggedIn(true)} />;
  return <AdminFrame>{children}</AdminFrame>;
}

function AdminLogin({ onLoggedIn }: { onLoggedIn: () => void }) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    const ok = await adminLogin(username, password);
    setBusy(false);
    if (ok) onLoggedIn();
    else setError(true);
  };

  return (
    <div className="relative flex min-h-dvh flex-col">
      <AdminDemoBar />
      <ThemeToggle className="absolute right-3 top-11" />
      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-sm">
          <div className="text-center">
            <Logo className="justify-center" markClassName="size-9" textClassName="text-3xl" />
            <h1 className="mt-6 text-2xl font-semibold text-ink-50">{t.admin.login.title}</h1>
            <p className="mt-2 text-[15px] text-ink-400">{t.admin.login.text}</p>
          </div>
          <form onSubmit={submit} className="mt-8 flex flex-col gap-4 rounded-2xl border border-ink-800 bg-ink-900 p-6">
            <TextField
              label={t.admin.login.username}
              autoComplete="username"
              autoCapitalize="none"
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError(false);
              }}
            />
            <TextField
              label={t.admin.login.password}
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value);
                setError(false);
              }}
            />
            {error && (
              <p role="alert" className="flex items-center gap-2 text-sm text-danger">
                <AlertIcon size={18} />
                {t.admin.login.error}
              </p>
            )}
            <Button type="submit" font="body" shape="soft" size="lg" block loading={busy}>
              {t.admin.login.submit}
            </Button>
          </form>
          <p className="mt-4 flex items-center justify-center gap-2 text-sm text-ink-400">
            <InfoIcon size={16} className="text-accent-ink" />
            {t.admin.login.demoHint}
          </p>
          <p className="mt-6 text-center">
            <Link href={routes.home} className="inline-flex min-h-11 items-center text-sm text-ink-400 hover:text-ink-100">
              ← {t.admin.viewShop}
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}

function AdminDemoBar() {
  return (
    <div className="border-b border-ink-50/[0.06] bg-ink-900 px-3 py-1.5 text-center text-[11.5px] tracking-[-0.005em] text-ink-300 sm:text-[12.5px]">
      <InfoIcon size={13} className="mr-1.5 inline-block -translate-y-px text-accent-ink" />
      {t.demo.banner}
    </div>
  );
}

function AdminFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const toast = useToast();
  const isActive = (href: string, exact?: boolean) =>
    exact ? pathname === href || pathname === href.replace(/\/$/, '') : pathname.startsWith(href.replace(/\/$/, ''));

  return (
    <div className="min-h-dvh">
      <AdminDemoBar />
      <header className="sticky top-0 z-40 border-b border-ink-50/[0.06] bg-ink-950/90 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6">
          <Link href={routes.admin.home} className="flex min-h-11 items-center gap-2.5">
            <Logo compact markClassName="size-8" />
            <span className="whitespace-nowrap text-[17px] font-semibold text-ink-50">
              <span className="hidden min-[400px]:inline">{siteConfig.name} </span>
              <span className="font-normal text-ink-400">
                <span className="hidden min-[400px]:inline">· </span>
                {t.admin.brand}
              </span>
            </span>
          </Link>
          <div className="ml-auto flex items-center gap-1">
            <ThemeToggle />
            <Link
              href={routes.home}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.admin.viewShop}
              className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl px-3 text-[15px] font-medium text-ink-300 transition-colors hover:bg-ink-50/[0.05] hover:text-ink-50"
            >
              <span className="hidden sm:inline">{t.admin.viewShop}</span>
              <ExternalIcon size={18} />
            </Link>
            <button
              type="button"
              onClick={async () => {
                await adminLogout();
                toast({ tone: 'info', title: t.admin.loggedOut });
              }}
              className="inline-flex min-h-11 items-center gap-2 rounded-xl px-3 text-[15px] font-medium text-ink-300 transition-colors hover:bg-ink-50/[0.05] hover:text-ink-50"
            >
              <LogoutIcon size={18} />
              <span className="hidden sm:inline">{t.admin.logout}</span>
              <span className="sr-only sm:hidden">{t.admin.logout}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto flex max-w-7xl gap-8 px-4 sm:px-6">
        <nav aria-label={t.admin.title} className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-60 shrink-0 flex-col gap-1 py-8 lg:flex">
          {NAV.map(({ href, label, icon: Icon, exact }) => {
            const active = isActive(href, exact);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'flex min-h-12 items-center gap-3 rounded-xl px-4 text-[15px] font-medium transition-colors',
                  active ? 'bg-ink-800 text-ink-50' : 'text-ink-300 hover:bg-ink-50/[0.04] hover:text-ink-50',
                )}
              >
                <Icon size={20} className={active ? 'text-accent-ink' : 'text-ink-400'} />
                {label}
              </Link>
            );
          })}
        </nav>
        <main className="min-w-0 flex-1 pb-[calc(8rem+var(--badge-h,0px))] pt-6 sm:pt-8 lg:pb-[calc(4rem+var(--badge-h,0px))]">{children}</main>
      </div>

      {/* Mobile bottom navigation (extra bottom room for the hosting badge, see --badge-h in globals.css) */}
      <nav
        aria-label={t.admin.title}
        className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-800 bg-ink-950/95 pb-[calc(env(safe-area-inset-bottom)+var(--badge-h,0px))] backdrop-blur-xl lg:hidden"
      >
        <ul className="grid grid-cols-6">
          {NAV.map(({ href, label, short, icon: Icon, exact }) => {
            const active = isActive(href, exact);
            return (
              <li key={href}>
                <Link
                  href={href}
                  aria-label={label}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex min-h-16 flex-col items-center justify-center gap-1 text-[11.5px] font-medium transition-colors',
                    active ? 'text-ink-50' : 'text-ink-400',
                  )}
                >
                  <span className={cn('flex h-8 w-12 items-center justify-center rounded-full transition-colors', active && 'bg-accent-soft text-accent-ink')}>
                    <Icon size={22} />
                  </span>
                  {short}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}

/** Page header used on every admin screen. */
export function AdminPageHeader({ title, intro, action }: { title: string; intro?: string; action?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:mb-8 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[1.75rem] font-semibold leading-tight tracking-tight text-ink-50 sm:text-[2rem]">{title}</h1>
        {intro && <p className="mt-1.5 max-w-xl text-[15px] leading-relaxed text-ink-400">{intro}</p>}
      </div>
      {action}
    </div>
  );
}

export function AdminCard({ children, className }: { children: ReactNode; className?: string }) {
  return <div className={cn('rounded-2xl border border-ink-800 bg-ink-900 p-5 sm:p-6', className)}>{children}</div>;
}
