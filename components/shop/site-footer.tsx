import Link from 'next/link';
import { Logo } from '@/components/logo';
import { ExternalIcon } from '@/components/ui/icons';
import { MethodBadge } from '@/components/ui/misc';
import { ThemeSwitcher } from '@/components/ui/theme-switch';
import { FIGHT_ACADEMY_URL, siteConfig } from '@/config/site';
import { CATEGORY_IDS } from '@/lib/catalog';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';

export function SiteFooter() {
  const { company } = siteConfig;
  return (
    <footer className="mt-24 border-t border-ink-800 bg-ink-925">
      <div className="stagger wrap grid grid-cols-1 gap-10 py-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr] lg:gap-12 lg:py-16">
        <div className="max-w-sm">
          <Logo />
          <p className="mt-4 font-display text-xl font-bold uppercase tracking-[0.04em] text-ink-200">{siteConfig.tagline}</p>
          <p className="mt-3 text-[15px] leading-relaxed text-ink-400">{t.footer.clubText}</p>
          <a
            href={FIGHT_ACADEMY_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex min-h-11 items-center gap-2 font-semibold text-ink-50 underline decoration-accent decoration-2 underline-offset-[6px] transition-colors hover:text-accent-ink"
          >
            {t.nav.clubWebsite}
            <ExternalIcon size={18} />
            <span className="sr-only">{t.common.externalLink}</span>
          </a>
        </div>

        <FooterColumn title={t.footer.shop}>
          <FooterLink href={routes.shop()}>{t.nav.allProducts}</FooterLink>
          {CATEGORY_IDS.map((category) => (
            <FooterLink key={category} href={routes.shop({ categorie: category })}>
              {t.categories[category].label}
            </FooterLink>
          ))}
        </FooterColumn>

        <FooterColumn title={t.footer.help}>
          <FooterLink href={routes.account}>{t.nav.account}</FooterLink>
          <FooterLink href={routes.terms}>{t.footer.terms}</FooterLink>
          <FooterLink href={routes.privacy}>{t.footer.privacy}</FooterLink>
          <FooterLink href={routes.contact}>{t.footer.contact}</FooterLink>
        </FooterColumn>

        <div>
          <h2 className="eyebrow text-ink-400">{t.footer.payWith}</h2>
          <div className="mt-4 flex flex-wrap gap-2">
            <MethodBadge method="bancontact" />
            <MethodBadge method="wero" />
          </div>
          <p className="mt-6 text-sm leading-relaxed text-ink-400">
            {siteConfig.club.name}
            <br />
            {siteConfig.club.pickupAddress}
          </p>
          <h2 className="eyebrow mt-7 text-ink-400">{t.theme.label}</h2>
          <ThemeSwitcher className="mt-3 max-w-xs" />
        </div>
      </div>

      <div className="border-t border-ink-800">
        {/* Extra bottom room (--badge-h) for the hosting badge, see globals.css. */}
        <div className="wrap flex flex-col gap-3 pb-[calc(1.5rem+var(--badge-h,0px))] pt-6 text-[13px] leading-relaxed text-ink-400 md:flex-row md:items-center md:justify-between">
          <p>
            {t.footer.companyLine(company.legalName, company.address)} · {t.footer.kbo(company.kbo)} · {t.footer.vat(company.vat)}
            <span className="ml-2 rounded bg-warning/10 px-1.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-warning">TODO</span>
          </p>
          <div className="flex items-center gap-4">
            <p>{t.footer.rights(new Date().getFullYear(), siteConfig.name)}</p>
            <Link href={routes.admin.home} className="inline-flex min-h-11 items-center text-ink-400 underline-offset-4 hover:text-ink-100 hover:underline">
              {t.footer.admin}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h2 className="eyebrow text-ink-400">{title}</h2>
      <ul className="mt-3 flex flex-col">{children}</ul>
    </div>
  );
}

function FooterLink({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <li>
      <Link href={href} className="inline-flex min-h-10 items-center text-[15px] text-ink-200 transition-colors hover:text-ink-50">
        {children}
      </Link>
    </li>
  );
}
