import Link from 'next/link';
import type { CSSProperties } from 'react';
import { FeaturedProducts, MemberBlock, NewArrivals } from '@/components/home/home-sections';
import { HeroSlider } from '@/components/home/hero-slider';
import { ButtonLink } from '@/components/ui/button';
import { ArrowRightIcon, CardIcon, ExternalIcon, ReturnIcon, StoreIcon, TagIcon } from '@/components/ui/icons';
import { SectionHeading } from '@/components/ui/misc';
import { FIGHT_ACADEMY_URL } from '@/config/site';
import { CATEGORY_IDS, CATEGORY_IMAGES } from '@/lib/catalog';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import { asset } from '@/lib/utils';

const USP_ICONS = [StoreIcon, TagIcon, CardIcon, ReturnIcon];

/*
 * Every section has its own scroll effect, so scrolling down stays interesting:
 * hero posters wipe in, USP icons pop, category tiles wipe up, "Nieuw binnen" glides
 * sideways, the member block opens up, popular products tilt in, the club photo opens
 * like a curtain. All defined in app/globals.css (MOTION).
 */
export default function HomePage() {
  return (
    <>
      <HeroSlider />

      {/* ——— USPs (icons pop in, one after the other) ——— */}
      <section aria-label="Voordelen" className="border-y border-ink-800 bg-ink-925">
        <ul className="mx-auto grid max-w-[82rem] grid-cols-2 gap-px bg-ink-800 lg:grid-cols-4">
          {t.home.usps.map((usp, index) => {
            const Icon = USP_ICONS[index];
            return (
              <li
                key={usp.title}
                style={{ '--stagger': index } as CSSProperties}
                className="flex items-start gap-3 bg-ink-925 px-4 py-5 sm:px-6 lg:items-center lg:py-6"
              >
                <Icon size={24} className="reveal-zoom mt-0.5 shrink-0 text-accent-ink lg:mt-0" />
                <div className="reveal min-w-0">
                  <p className="font-display text-[17px] font-bold uppercase leading-tight tracking-[0.04em] text-ink-50">{usp.title}</p>
                  <p className="mt-0.5 text-[13px] leading-snug text-ink-400 sm:text-sm">{usp.text}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      {/* ——— Categories: tiles wipe up one after the other, photos settle into place ——— */}
      <section className="wrap pt-16 sm:pt-20">
        <SectionHeading title={t.home.categoriesTitle} />
        <ul data-theme="dark" className="stagger stagger-wipe grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {CATEGORY_IDS.map((category) => (
            <li key={category}>
              {/* overflow-clip (not hidden) so the photo's scroll animation follows the page. */}
              <Link
                href={routes.shop({ categorie: category })}
                className="group relative block aspect-[4/5] overflow-clip rounded-xl bg-ink-900 ring-1 ring-inset ring-ink-50/[0.05]"
              >
                <div className="settle-img absolute inset-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={asset(`/images/${CATEGORY_IMAGES[category]}.webp`)}
                    alt=""
                    width={800}
                    height={1000}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.05]"
                  />
                </div>
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink-950 via-ink-950/35 to-transparent" />
                <span className="absolute right-4 top-4 hidden size-10 items-center justify-center rounded-full bg-ink-50 text-ink-950 transition-[background-color,transform] duration-300 group-hover:translate-x-0.5 group-hover:bg-accent group-hover:text-accent-fg sm:flex">
                  <ArrowRightIcon size={18} />
                </span>
                <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5">
                  <p className="heading text-[clamp(1.2rem,5.6vw,1.65rem)] text-ink-50 sm:text-4xl lg:text-[1.85rem] xl:text-4xl">
                    {t.categories[category].label}
                  </p>
                  <p className="mt-1 flex items-center gap-1 text-[13px] font-medium text-ink-300 sm:hidden">
                    {t.home.seeAll}
                    <ArrowRightIcon size={14} className="text-accent-ink" />
                  </p>
                  <p className="mt-1 hidden text-sm text-ink-300 sm:block">{t.categories[category].blurb}</p>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <NewArrivals />

      <MemberBlock />

      <FeaturedProducts />

      {/* ——— Club: the photo opens like a curtain, the text slides in from the right ——— */}
      <section className="wrap pt-20 sm:pt-28">
        {/* overflow-clip (not hidden) keeps the page as the scroll timeline for the photo drift. */}
        <div className="grid items-center gap-8 overflow-clip rounded-2xl border border-ink-800 bg-ink-900 md:grid-cols-2 md:gap-0">
          <div className="reveal-curtain relative aspect-[4/3] overflow-clip md:aspect-auto md:h-full md:min-h-[26rem]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={asset('/images/club/club-training.webp')}
              alt="Training bij Fight Academy"
              width={1200}
              height={900}
              loading="lazy"
              decoding="async"
              className="drift-img absolute inset-0 size-full object-cover"
            />
          </div>
          <div className="reveal-right px-6 pb-8 sm:px-10 md:py-12 lg:px-14">
            <p className="eyebrow text-accent-ink">{t.home.clubEyebrow}</p>
            <h2 className="heading mt-3 text-4xl text-ink-50 sm:text-5xl">{t.home.clubTitle}</h2>
            <p className="mt-4 max-w-md text-[15px] leading-relaxed text-ink-300 sm:text-base">{t.home.clubText}</p>
            <div className="mt-7 flex flex-col items-start gap-2">
              <ButtonLink href={FIGHT_ACADEMY_URL} external variant="secondary">
                {t.home.clubCta}
                <ExternalIcon size={18} />
                <span className="sr-only">{t.common.externalLink}</span>
              </ButtonLink>
              <p className="text-sm text-ink-500">{t.home.clubNote}</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
