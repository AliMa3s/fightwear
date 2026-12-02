'use client';

import { useCallback, useEffect, useRef, useState, type AnimationEvent, type CSSProperties, type TouchEvent } from 'react';
import { HeroPointer } from '@/components/home/hero-pointer';
import { LogoMark } from '@/components/logo';
import { ButtonLink } from '@/components/ui/button';
import { ArrowRightIcon, PauseIcon, PlayIcon } from '@/components/ui/icons';
import { t } from '@/lib/i18n';
import { routes } from '@/lib/routes';
import { asset, cn } from '@/lib/utils';

/** Photos and links per poster; the texts are in lib/i18n (t.home.slides). */
const SLIDES = [
  {
    image: '/images/hero/hero-main-tall.webp',
    imageWide: '/images/hero/hero-main-wide.webp',
    width: 900,
    height: 1200,
    alt: 'Vechtsporter in actie tijdens een training',
    imageClass: 'inset-0 size-full object-cover object-[60%_center]',
    href: routes.shop(),
    hrefSecondary: routes.shop({ categorie: 'handschoenen' }),
  },
  {
    image: '/images/hero/hero-promo.webp',
    width: 1600,
    height: 900,
    alt: 'Bokser met rode handschoenen slaat op het pad van de trainer',
    imageClass: 'inset-0 size-full object-cover object-[74%_center]',
    href: routes.shop({ categorie: 'handschoenen' }),
    hrefSecondary: routes.shop({ categorie: 'bescherming' }),
  },
  {
    // Square photo on black: on wider screens it sits on the right and fades into the background.
    image: '/images/products/hoodie-black-2.webp',
    width: 1000,
    height: 1000,
    alt: 'Iemand in een zwarte hoodie',
    imageClass:
      'inset-y-0 right-0 h-full w-full object-cover object-[50%_28%] md:w-[min(62%,50rem)] md:[mask-image:linear-gradient(to_right,transparent,black_38%)]',
    href: routes.shop({ categorie: 'kleding' }),
  },
];
const COUNT = SLIDES.length;

/** Rising embers: [left %, size px, duration s, delay s, sideways drift px]. */
const EMBERS: Array<[number, number, number, number, number]> = [
  [8, 3, 12, -2, 30],
  [21, 2, 15, -9, -20],
  [34, 3, 13, -5, 35],
  [47, 2, 16, -12, 25],
  [59, 4, 12, -3, -30],
  [71, 2, 14, -7, 40],
  [83, 3, 13, -10, -25],
  [94, 2, 15, -6, 20],
];

/**
 * Home hero: three posters that change every 6.5 s. A new photo wipes in from the right,
 * its headline rises from a mask. The progress bars double as buttons; hovering a button,
 * keyboard focus or the pause button stops the timer. Swipe on touch screens.
 * The timer is the progress bar's CSS animation, so reduced motion simply means no autoplay.
 */
export function HeroSlider() {
  const [{ active, previous }, setSlides] = useState({ active: 0, previous: -1 });
  const [paused, setPaused] = useState(false);
  const touchStart = useRef<number | null>(null);
  const rootRef = useRef<HTMLElement>(null);

  // Decode the other posters' photos ahead of time, so a new poster never wipes in as a black frame.
  useEffect(() => {
    const images = rootRef.current?.querySelectorAll<HTMLImageElement>('.hero-media img') ?? [];
    const timer = window.setTimeout(() => images.forEach((image) => image.decode().catch(() => undefined)), 1500);
    return () => window.clearTimeout(timer);
  }, []);

  const show = useCallback((index: number) => {
    setSlides((current) => {
      const next = (index + COUNT) % COUNT;
      return next === current.active ? current : { active: next, previous: current.active };
    });
  }, []);
  const step = useCallback((delta: number) => {
    setSlides((current) => ({ active: (current.active + delta + COUNT) % COUNT, previous: current.active }));
  }, []);

  const stateOf = (index: number) => (index === active ? 'active' : index === previous ? 'prev' : 'idle');

  const onProgressEnd = (event: AnimationEvent) => {
    if (event.animationName === 'slide-progress') step(1);
  };
  const onTouchStart = (event: TouchEvent) => {
    touchStart.current = event.touches[0]?.clientX ?? null;
  };
  const onTouchEnd = (event: TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    const end = event.changedTouches[0]?.clientX;
    if (start === null || end === undefined || Math.abs(end - start) < 50) return;
    step(end < start ? 1 : -1);
  };

  return (
    <section
      ref={rootRef}
      data-theme="dark"
      aria-roledescription="carousel"
      aria-label={t.home.slider.label}
      data-moved={previous >= 0 ? '' : undefined}
      data-paused={paused ? '' : undefined}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      // overflow-clip (not hidden): keeps the page as the scroll timeline for the scroll effects.
      className="hero-slider relative isolate overflow-clip bg-ink-950 text-ink-100"
    >
      {/* Photos, stacked. parallax: drifts while scrolling away; depth-back: shifts with the mouse. */}
      <div className="parallax depth-back absolute inset-0 -z-20">
        {SLIDES.map((slide, index) => (
          <div key={slide.image} data-state={stateOf(index)} className="hero-media absolute inset-0 bg-ink-950">
            <div className="hero-media-inner absolute inset-0">
              <picture>
                {slide.imageWide && <source media="(min-width: 768px)" srcSet={asset(slide.imageWide)} width={1920} height={1080} />}
                <img
                  src={asset(slide.image)}
                  alt={index === active ? slide.alt : ''}
                  width={slide.width}
                  height={slide.height}
                  fetchPriority={index === 0 ? 'high' : 'low'}
                  decoding={index === 0 ? 'sync' : 'async'}
                  className={cn('hero-photo absolute', slide.imageClass)}
                />
              </picture>
            </div>
          </div>
        ))}
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,var(--ink-950)_8%,rgb(11_11_12/0.86)_42%,rgb(11_11_12/0.35)_74%,rgb(11_11_12/0.5))] md:bg-[linear-gradient(100deg,var(--ink-950)_10%,rgb(11_11_12/0.78)_42%,rgb(11_11_12/0.1)_78%)]"
      />
      {/* Atmosphere: breathing glow, rising embers, film grain. */}
      <div aria-hidden="true" className="hero-glow -z-10" />
      <div aria-hidden="true" className="hero-embers depth-front -z-10">
        {EMBERS.map(([x, size, duration, delay, drift]) => (
          <span
            key={x}
            style={{ '--x': `${x}%`, '--s': `${size}px`, '--d': `${duration}s`, '--delay': `${delay}s`, '--dx': `${drift}px` } as CSSProperties}
          />
        ))}
      </div>
      <div aria-hidden="true" className="grain absolute inset-0 -z-10" />
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-ink-950 to-transparent" />

      {/* Texts: all posters share one grid cell, so the tallest one sets the height. */}
      <div className="scroll-out grid" aria-live={paused ? 'polite' : 'off'}>
        {SLIDES.map((slide, index) => {
          const copy = t.home.slides[index];
          const Heading = index === 0 ? 'h1' : 'h2';
          const isActive = index === active;
          return (
            <div
              key={slide.image}
              role="group"
              aria-roledescription="slide"
              aria-label={t.home.slider.slide(index + 1, COUNT)}
              aria-hidden={isActive ? undefined : true}
              inert={!isActive}
              data-state={stateOf(index)}
              className="hero-content wrap col-start-1 row-start-1 flex min-h-[80svh] flex-col justify-end pb-24 pt-36 md:min-h-[min(46rem,calc(100svh-var(--header-h)-2rem))] md:justify-center md:py-28"
            >
              {copy.eyebrow && <p className="hero-eyebrow eyebrow mb-4 text-accent-ink">{copy.eyebrow}</p>}
              <Heading className="heading text-[clamp(3.75rem,17vw,9.5rem)] leading-[0.84] text-ink-50">
                <span className="hero-line">
                  <span className="hero-line-inner">{copy.title[0]}</span>
                </span>
                <span className="hero-line font-[family-name:var(--font-display-italic)] italic text-accent-ink">
                  <span className="hero-line-inner hero-punch">{copy.title[1]}</span>
                </span>
              </Heading>
              <p className="hero-fade mt-6 max-w-[30rem] text-[17px] leading-relaxed text-ink-200 [--delay:550ms] sm:text-lg">
                {copy.text}
              </p>
              <div className="hero-fade mt-8 flex flex-col gap-3 [--delay:700ms] sm:flex-row">
                {/* btn-shine: a light sweep runs over the main button every few seconds. */}
                <ButtonLink href={slide.href} size="lg" className="btn-shine">
                  {copy.cta}
                  <ArrowRightIcon size={20} />
                </ButtonLink>
                {copy.ctaSecondary && slide.hrefSecondary && (
                  <ButtonLink href={slide.hrefSecondary} size="lg" variant="outline" className="border-ink-500 bg-ink-950/30 backdrop-blur-sm">
                    {copy.ctaSecondary}
                  </ButtonLink>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Rotating badge (tablet and up). */}
      <div
        aria-hidden="true"
        className="hero-badge depth-front absolute bottom-12 right-8 hidden size-36 md:block lg:bottom-16 lg:right-14 lg:size-44"
      >
        <svg viewBox="0 0 160 160" className="hero-badge-ring size-full">
          <defs>
            <path id="hero-badge-path" d="M80 80m-62 0a62 62 0 1 1 124 0a62 62 0 1 1-124 0" />
          </defs>
          {/* textLength spreads the text exactly once around the circle (2π × 62). */}
          <text className="fill-ink-50 font-display text-[15px] font-bold uppercase">
            <textPath href="#hero-badge-path" textLength={389} lengthAdjust="spacing">{t.home.heroBadge}</textPath>
          </text>
        </svg>
        <span className="absolute inset-0 m-auto flex size-16 items-center justify-center rounded-full bg-ink-950/80 ring-1 ring-ink-50/15 backdrop-blur-sm lg:size-20">
          <LogoMark className="size-9 text-ink-50 lg:size-11" />
        </span>
      </div>

      {/* Controls: one progress bar per poster (click to jump) and pause / play. */}
      <div className="hero-controls absolute inset-x-0 bottom-0 z-10">
        <div className="wrap flex items-center gap-1 pb-4 md:pb-6">
          {SLIDES.map((slide, index) => (
            <button
              key={slide.image}
              type="button"
              onClick={() => show(index)}
              aria-label={t.home.slider.goTo(index + 1, COUNT, t.home.slides[index].label)}
              aria-current={index === active ? 'true' : undefined}
              className="group flex h-11 w-12 items-center px-1 sm:w-16"
            >
              <span className="relative h-[3px] w-full overflow-clip rounded-full bg-ink-50/25 transition-colors group-hover:bg-ink-50/45">
                <span
                  className={cn('slide-progress absolute inset-0 bg-accent', index === active && 'is-active', index < active && 'is-done')}
                  onAnimationEnd={index === active ? onProgressEnd : undefined}
                />
              </span>
            </button>
          ))}
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            aria-label={paused ? t.home.slider.play : t.home.slider.pause}
            className="slide-toggle ml-1 inline-flex size-11 items-center justify-center rounded-full text-ink-200 transition-colors hover:bg-ink-50/10 hover:text-ink-50"
          >
            {paused ? <PlayIcon size={18} /> : <PauseIcon size={18} />}
          </button>
        </div>
      </div>

      <HeroPointer />
    </section>
  );
}
