'use client';

import Link from 'next/link';
import { Logo } from '@/components/logo';
import { useAuth } from '@/components/providers/auth-provider';
import { Dialog } from '@/components/ui/dialog';
import { ArrowRightIcon, ChevronRightIcon, ExternalIcon, UserIcon } from '@/components/ui/icons';
import { ThemeSwitcher } from '@/components/ui/theme-switch';
import { FIGHT_ACADEMY_URL } from '@/config/site';
import { CATEGORY_IDS, CATEGORY_IMAGES } from '@/lib/catalog';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import { asset } from '@/lib/utils';

export function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { user } = useAuth();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      side="left"
      title={<Logo />}
      bodyClassName="px-0 sm:px-0"
    >
      <nav aria-label={t.nav.menu} className="flex flex-col py-3">
        <Link
          href={routes.shop()}
          onClick={onClose}
          className="flex min-h-14 items-center justify-between px-5 font-display text-2xl font-extrabold uppercase tracking-[0.02em] text-ink-50 hover:bg-ink-50/[0.04]"
        >
          {t.nav.allProducts}
          <ArrowRightIcon size={20} className="text-accent-ink" />
        </Link>
        <ul className="mt-1 flex flex-col">
          {CATEGORY_IDS.map((category) => (
            <li key={category}>
              <Link
                href={routes.shop({ categorie: category })}
                onClick={onClose}
                className="flex min-h-16 items-center gap-4 px-5 py-2 transition-colors hover:bg-ink-50/[0.04]"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={asset(`/images/${CATEGORY_IMAGES[category]}.webp`)}
                  alt=""
                  width={48}
                  height={60}
                  loading="lazy"
                  className="h-14 w-12 rounded-md bg-ink-800 object-cover"
                />
                <span className="flex min-w-0 flex-1 flex-col">
                  <span className="font-display text-xl font-bold uppercase tracking-[0.03em] text-ink-50">
                    {t.categories[category].label}
                  </span>
                  <span className="truncate text-sm text-ink-400">{t.categories[category].blurb}</span>
                </span>
                <ChevronRightIcon size={20} className="text-ink-500" />
              </Link>
            </li>
          ))}
        </ul>

        <div className="mx-5 my-4 h-px bg-ink-800" />

        <Link
          href={user ? routes.account : routes.login()}
          onClick={onClose}
          className="flex min-h-12 items-center gap-3 px-5 text-[15px] font-medium text-ink-100 hover:bg-ink-50/[0.04]"
        >
          <UserIcon size={20} className="text-ink-400" />
          {user ? t.nav.account : `${t.nav.login} / ${t.auth.registerTitle.toLowerCase()}`}
        </Link>
        <a
          href={FIGHT_ACADEMY_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-12 items-center gap-3 px-5 text-[15px] font-medium text-ink-100 hover:bg-ink-50/[0.04]"
        >
          <ExternalIcon size={20} className="text-ink-400" />
          {t.nav.clubWebsite}
          <span className="sr-only">{t.common.externalLink}</span>
        </a>

        <div className="mt-5 px-5">
          <p className="eyebrow mb-2 text-ink-400">{t.theme.label}</p>
          <ThemeSwitcher />
        </div>

        <div className="mt-4 flex flex-wrap gap-x-5 gap-y-1 px-5 text-sm text-ink-400">
          <Link href={routes.terms} onClick={onClose} className="py-2 hover:text-ink-100">
            {t.footer.terms}
          </Link>
          <Link href={routes.privacy} onClick={onClose} className="py-2 hover:text-ink-100">
            {t.footer.privacy}
          </Link>
          <Link href={routes.contact} onClick={onClose} className="py-2 hover:text-ink-100">
            {t.footer.contact}
          </Link>
        </div>
      </nav>
    </Dialog>
  );
}
