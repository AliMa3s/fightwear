'use client';

import { useRef, useState } from 'react';
import { ProductImage } from '@/components/product-image';
import { ChevronLeftIcon, ChevronRightIcon } from '@/components/ui/icons';
import { ProductBadge } from '@/components/ui/misc';
import { t } from '@/lib/i18n';
import type { ProductBadge as Badge, ProductImage as Image } from '@/lib/types';
import { cn } from '@/lib/utils';

export function Gallery({ images, badge, name }: { images: Image[]; badge: Badge | null; name: string }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const count = images.length;

  const goTo = (index: number) => {
    const track = trackRef.current;
    if (!track) return;
    const next = (index + count) % count;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left: next * track.clientWidth, behavior: reduce ? 'auto' : 'smooth' });
    setActive(next);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="group relative -mx-4 overflow-hidden bg-ink-900 sm:mx-0 sm:rounded-2xl">
        <div
          ref={trackRef}
          onScroll={(event) => {
            const track = event.currentTarget;
            const index = Math.round(track.scrollLeft / Math.max(1, track.clientWidth));
            if (index !== active) setActive(index);
          }}
          className="no-scrollbar flex aspect-square snap-x snap-mandatory overflow-x-auto overscroll-x-contain"
          aria-roledescription="carousel"
          aria-label={name}
          tabIndex={count > 1 ? 0 : -1}
          onKeyDown={(event) => {
            if (event.key === 'ArrowRight') goTo(active + 1);
            if (event.key === 'ArrowLeft') goTo(active - 1);
          }}
        >
          {(count ? images : [null]).map((image, index) => (
            <div
              key={image ? `${image.kind}:${image.kind === 'static' ? image.src : image.id}` : 'empty'}
              className="relative size-full shrink-0 snap-center"
              aria-roledescription="slide"
              aria-label={count > 1 ? t.product.photo(index + 1, count) : undefined}
            >
              <ProductImage
                image={image}
                variant="full"
                priority={index === 0}
                sizes="(min-width: 1024px) 55vw, 100vw"
                className="size-full object-cover"
              />
            </div>
          ))}
        </div>

        {badge && (
          <div className="pointer-events-none absolute left-4 top-4">
            <ProductBadge badge={badge} className="h-7 px-3" />
          </div>
        )}

        {count > 1 && (
          <>
            <div className="pointer-events-none absolute inset-x-0 bottom-4 flex justify-center gap-1.5 sm:hidden">
              {images.map((_, index) => (
                <span
                  key={index}
                  className={cn(
                    'h-1.5 rounded-full bg-white transition-all duration-300',
                    index === active ? 'w-5 opacity-100' : 'w-1.5 opacity-50',
                  )}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => goTo(active - 1)}
              aria-label={t.product.showPhoto(((active - 1 + count) % count) + 1)}
              className="absolute left-3 top-1/2 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-ink-950/70 text-ink-50 opacity-0 backdrop-blur transition-opacity hover:bg-ink-950 focus-visible:opacity-100 group-hover:opacity-100 sm:flex"
            >
              <ChevronLeftIcon />
            </button>
            <button
              type="button"
              onClick={() => goTo(active + 1)}
              aria-label={t.product.showPhoto(((active + 1) % count) + 1)}
              className="absolute right-3 top-1/2 hidden size-11 -translate-y-1/2 items-center justify-center rounded-full bg-ink-950/70 text-ink-50 opacity-0 backdrop-blur transition-opacity hover:bg-ink-950 focus-visible:opacity-100 group-hover:opacity-100 sm:flex"
            >
              <ChevronRightIcon />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="hidden gap-3 sm:flex">
          {images.map((image, index) => (
            <button
              key={index}
              type="button"
              onClick={() => goTo(index)}
              aria-label={t.product.showPhoto(index + 1)}
              aria-current={index === active}
              className={cn(
                'size-20 overflow-hidden rounded-lg bg-ink-900 ring-2 ring-offset-2 ring-offset-ink-950 transition-[box-shadow,opacity] lg:size-24',
                index === active ? 'ring-accent' : 'opacity-70 ring-transparent hover:opacity-100',
              )}
            >
              <ProductImage image={image} sizes="96px" className="size-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
