import Link from 'next/link';
import type { CSSProperties } from 'react';
import { FeaturedProducts, NewArrivals } from '@/components/home/home-sections';
import { HeroSlider } from '@/components/home/hero-slider';
import { ArrowRightIcon, CardIcon, ReturnIcon, StoreIcon, TruckIcon } from '@/components/ui/icons';
import { SectionHeading } from '@/components/ui/misc';
import { CATEGORY_IDS, CATEGORY_IMAGES } from '@/lib/catalog';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import { asset, cn } from '@/lib/utils';

const USP_ICONS = [StoreIcon, TruckIcon, CardIcon, ReturnIcon];

/*
 * Every section has its own scroll effect, so scrolling down stays interesting:
 * hero posters wipe in, USP icons pop, category tiles wipe up, "Nieuw binnen" glides
 * sideways, popular products tilt in. All defined in app/globals.css (MOTION).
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
        <ul data-theme="dark" className="stagger stagger-wipe grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5 lg:gap-4">
          {CATEGORY_IDS.map((category, index) => (
            // An odd last tile spans the full row on phones and tablets.
            <li key={category} className={cn(index === CATEGORY_IDS.length - 1 && CATEGORY_IDS.length % 2 === 1 && 'col-span-2 lg:col-span-1')}>
              {/* overflow-clip (not hidden) so the photo's scroll animation follows the page. */}
              <Link
                href={routes.shop({ categorie: category })}
                className={cn(
                  'group relative block overflow-clip rounded-xl bg-ink-900 ring-1 ring-inset ring-ink-50/[0.05]',
                  index === CATEGORY_IDS.length - 1 && CATEGORY_IDS.length % 2 === 1 ? 'aspect-[8/5] lg:aspect-[4/5]' : 'aspect-[4/5]',
                )}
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
                  <p className="heading text-[clamp(1.2rem,5.6vw,1.65rem)] text-ink-50 sm:text-4xl lg:text-[1.45rem] xl:text-[1.8rem]">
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

      <FeaturedProducts />

    </>
  );
}
