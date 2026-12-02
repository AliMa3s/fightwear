'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Logo } from '@/components/logo';
import { useAuth } from '@/components/providers/auth-provider';
import { useCart } from '@/components/providers/cart-provider';
import { IconButton } from '@/components/ui/button';
import { BagIcon, MenuIcon, SearchIcon, UserIcon } from '@/components/ui/icons';
import { ThemeToggle } from '@/components/ui/theme-switch';
import { CATEGORY_IDS } from '@/lib/catalog';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import { cn } from '@/lib/utils';
import { MobileMenu } from './mobile-menu';
import { SearchDialog } from './search-dialog';

function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join('');
}

export function SiteHeader() {
  const pathname = usePathname();
  const { count, openCart, ready } = useCart();
  const { user } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const inShop = pathname.startsWith('/shop') || pathname.startsWith('/product');

  return (
    <>
      {/* site-header: turns solid while scrolling; scroll-progress: thin line showing how far down you are. */}
      <header className="site-header sticky top-0 z-40 border-b border-ink-50/[0.06] bg-ink-950/85 backdrop-blur-xl backdrop-saturate-150">
        <div className="wrap flex h-[var(--header-h)] items-center gap-1">
          <IconButton label={t.nav.openMenu} onClick={() => setMenuOpen(true)} className="-ml-2.5 lg:hidden">
            <MenuIcon />
          </IconButton>

          <Link href={routes.home} className="logo-link mr-auto flex min-h-11 items-center rounded-md lg:mr-5 xl:mr-8">
            {/* Slightly smaller name on the narrowest phones, so it fits next to the buttons. */}
            <Logo animated textClassName="max-[379px]:text-[1.3rem]" />
          </Link>

          <nav aria-label="Hoofdmenu" className="mr-auto hidden items-center gap-1 lg:flex">
            <NavLink href={routes.shop()} active={inShop && pathname.startsWith('/shop')}>
              {t.nav.shop}
            </NavLink>
            {CATEGORY_IDS.map((category) => (
              <NavLink key={category} href={routes.shop({ categorie: category })}>
                {t.categories[category].label}
              </NavLink>
            ))}
          </nav>

          <div className="-mr-2.5 flex items-center">
            <ThemeToggle className="max-[359px]:hidden" />
            <IconButton label={t.nav.search} onClick={() => setSearchOpen(true)}>
              <SearchIcon />
            </IconButton>
            <Link
              href={user ? routes.account : routes.login()}
              aria-label={user ? `${t.nav.account} (${user.name})` : t.nav.login}
              title={user ? t.nav.account : t.nav.login}
              className="relative inline-flex size-11 items-center justify-center rounded-full text-ink-100 transition-colors hover:bg-ink-50/[0.08]"
            >
              {user ? (
                <span
                  className={cn(
                    'flex size-8 items-center justify-center rounded-full bg-ink-800 text-[12px] font-bold tracking-wide text-ink-50 ring-2',
                    user.customerType === 'klant' ? 'ring-ink-600' : 'ring-accent',
                  )}
                >
                  {initials(user.name)}
                </span>
              ) : (
                <UserIcon />
              )}
            </Link>
            <button
              type="button"
              onClick={openCart}
              aria-label={t.nav.cartWithCount(count)}
              title={t.nav.cart}
              className="relative inline-flex size-11 items-center justify-center rounded-full text-ink-100 transition-colors hover:bg-ink-50/[0.08] active:scale-95"
            >
              <BagIcon />
              {ready && count > 0 && (
                <span
                  key={count}
                  className="absolute right-0.5 top-0.5 flex h-[19px] min-w-[19px] animate-pop items-center justify-center rounded-full bg-accent px-1 text-[11px] font-bold leading-none text-accent-fg tabular ring-2 ring-ink-950"
                >
                  {count > 99 ? '99+' : count}
                </span>
              )}
            </button>
          </div>
        </div>
        <span aria-hidden="true" className="scroll-progress" />
      </header>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <SearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

function NavLink({ href, active, children }: { href: string; active?: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'group relative flex h-11 items-center rounded-md px-2 font-display text-[16px] font-bold uppercase tracking-[0.05em] xl:px-3 xl:text-[17px] xl:tracking-[0.06em] transition-colors',
        active ? 'text-ink-50' : 'text-ink-300 hover:text-ink-50',
      )}
    >
      {children}
      <span
        aria-hidden="true"
        className={cn(
          'absolute inset-x-3 bottom-1.5 h-0.5 origin-left -skew-x-12 bg-accent transition-transform duration-300 ease-[var(--ease-out-expo)]',
          active ? 'scale-x-100' : 'scale-x-0 group-hover:scale-x-100',
        )}
      />
    </Link>
  );
}
