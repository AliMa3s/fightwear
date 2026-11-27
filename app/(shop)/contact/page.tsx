import type { Metadata } from 'next';
import { LegalPage } from '@/components/legal/legal-page';
import { ButtonLink } from '@/components/ui/button';
import { ClockIcon, ExternalIcon, MailIcon, PhoneIcon, PinIcon } from '@/components/ui/icons';
import { FIGHT_ACADEMY_URL, siteConfig } from '@/config/site';
import { t } from '@/lib/i18n';

export const metadata: Metadata = { title: 'Contact' };

// TODO: echte contactgegevens en openingsuren invullen.
export default function ContactPage() {
  const { company, club } = siteConfig;
  const items = [
    { icon: MailIcon, label: 'E-mail', value: company.email, href: `mailto:${company.email}` },
    { icon: PhoneIcon, label: 'Telefoon', value: company.phone, href: `tel:${company.phone.replace(/\s/g, '')}` },
    { icon: PinIcon, label: 'Afhalen in de club', value: club.pickupAddress },
    { icon: ClockIcon, label: 'Afhaaluren', value: club.pickupHours },
  ];
  return (
    <LegalPage title={t.legal.contactTitle}>
      <p>
        Vragen over een bestelling, een maat of een retour? We helpen je graag. Voor lessen, uurrooster en lidmaatschap kijk je best op
        de website van {club.name}.
      </p>
      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map(({ icon: Icon, label, value, href }) => (
          <li key={label} className="flex items-start gap-3 rounded-xl border border-ink-800 bg-ink-900 p-4">
            <Icon size={22} className="mt-0.5 shrink-0 text-accent-ink" />
            <div className="min-w-0">
              <p className="text-sm text-ink-400">{label}</p>
              {href ? (
                <a href={href} className="break-words">
                  {value}
                </a>
              ) : (
                <p className="text-ink-100">{value}</p>
              )}
            </div>
          </li>
        ))}
      </ul>
      <div>
        <ButtonLink href={FIGHT_ACADEMY_URL} external variant="secondary">
          {t.nav.clubWebsite}
          <ExternalIcon size={18} />
          <span className="sr-only">{t.common.externalLink}</span>
        </ButtonLink>
      </div>
      <p className="text-sm text-ink-500">
        {company.legalName} · {company.address} · KBO {company.kbo} · btw {company.vat}
      </p>
    </LegalPage>
  );
}
