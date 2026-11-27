'use client';

import { useEffect, useState } from 'react';
import { getPhotoUrls } from '@/lib/data/photos';
import type { ProductImage as ProductImageType } from '@/lib/types';
import { asset, cn } from '@/lib/utils';
import { ImageIcon } from './ui/icons';

interface ProductImageProps {
  image: ProductImageType | null | undefined;
  /** Which file to prefer; static images also get a srcset. */
  variant?: 'thumb' | 'full';
  sizes?: string;
  priority?: boolean;
  className?: string;
  alt?: string;
}

function Fallback({ className, label }: { className?: string; label?: string }) {
  return (
    <div
      role={label ? 'img' : undefined}
      aria-label={label}
      className={cn('flex items-center justify-center bg-ink-850 text-ink-600', className)}
    >
      <ImageIcon size={32} />
    </div>
  );
}

function UploadedImage({
  id,
  alt,
  variant,
  className,
  priority,
}: {
  id: string;
  alt: string;
  variant: 'thumb' | 'full';
  className?: string;
  priority?: boolean;
}) {
  const [state, setState] = useState<{ id: string; urls: { full: string; thumb: string } | null } | null>(null);

  useEffect(() => {
    let active = true;
    getPhotoUrls(id).then((urls) => {
      if (active) setState({ id, urls });
    });
    return () => {
      active = false;
    };
  }, [id]);

  if (!state || state.id !== id) return <div aria-hidden="true" className={cn('skeleton', className)} />;
  if (!state.urls) return <Fallback className={className} label={alt} />;
  return (
    // Uploaded photos are blob: URLs from IndexedDB, so next/image can't help here.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={variant === 'full' ? state.urls.full : state.urls.thumb}
      alt={alt}
      className={className}
      loading={priority ? 'eager' : 'lazy'}
      decoding="async"
      width={variant === 'full' ? 1200 : 480}
      height={variant === 'full' ? 1200 : 480}
    />
  );
}

/** Renders a product photo: bundled WebP files or photos uploaded in the admin. */
export function ProductImage({ image, variant = 'thumb', sizes, priority = false, className, alt }: ProductImageProps) {
  const [failed, setFailed] = useState<string | null>(null);
  const altText = alt ?? image?.alt ?? '';

  if (!image) return <Fallback className={className} />;

  if (image.kind === 'upload') {
    return <UploadedImage id={image.id} alt={altText} variant={variant} className={className} priority={priority} />;
  }

  if (failed === image.src) return <Fallback className={className} label={altText} />;

  const small = asset(`/images/${image.src}-sm.webp`);
  const large = asset(`/images/${image.src}.webp`);
  return (
    // Static export: images are pre-optimized WebP files with a srcset.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={variant === 'full' ? large : small}
      srcSet={`${small} 480w, ${large} 1000w`}
      sizes={sizes ?? (variant === 'full' ? '(min-width: 1024px) 50vw, 100vw' : '(min-width: 1024px) 22vw, (min-width: 640px) 33vw, 50vw')}
      alt={altText}
      width={1000}
      height={1000}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding={priority ? 'sync' : 'async'}
      onError={() => setFailed(image.src)}
      className={className}
    />
  );
}
