'use client';

import { useRef, useState, type DragEvent } from 'react';
import { ProductImage } from '@/components/product-image';
import { CameraIcon, ChevronLeftIcon, ChevronRightIcon, ImageIcon, TrashIcon, UploadIcon } from '@/components/ui/icons';
import { useToast } from '@/components/ui/toast';
import { savePhoto } from '@/lib/data/photos';
import { t } from '@/lib/i18n';
import { processProductPhoto } from '@/lib/image-processing';
import type { ProductImage as ProductImageType } from '@/lib/types';
import { cn } from '@/lib/utils';

interface PhotoUploaderProps {
  images: ProductImageType[];
  onChange: (images: ProductImageType[]) => void;
  /** Called with the ids of freshly stored photos (so unsaved ones can be cleaned up). */
  onUploaded: (ids: string[]) => void;
  altText: string;
}

const keyOf = (image: ProductImageType) => (image.kind === 'static' ? `s:${image.src}` : `u:${image.id}`);

export function PhotoUploader({ images, onChange, onUploaded, altText }: PhotoUploaderProps) {
  const toast = useToast();
  const fileInput = useRef<HTMLInputElement>(null);
  const cameraInput = useRef<HTMLInputElement>(null);
  const [dragOver, setDragOver] = useState(false);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  const addFiles = async (fileList: FileList | File[] | null) => {
    const files = Array.from(fileList ?? []).filter((file) => file.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif|gif|avif)$/i.test(file.name));
    if (!files.length) return;
    setProgress({ done: 0, total: files.length });
    const added: ProductImageType[] = [];
    const ids: string[] = [];
    for (const [index, file] of files.entries()) {
      try {
        const { full, thumb } = await processProductPhoto(file);
        const id = await savePhoto(full, thumb);
        ids.push(id);
        added.push({ kind: 'upload', id, alt: altText });
      } catch {
        toast({ tone: 'error', title: t.admin.form.photoError, description: file.name });
      }
      setProgress({ done: index + 1, total: files.length });
    }
    setProgress(null);
    if (ids.length) onUploaded(ids);
    if (added.length) onChange([...images, ...added]);
  };

  const move = (from: number, to: number) => {
    if (to < 0 || to >= images.length || from === to) return;
    const next = [...images];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  const remove = (index: number) => onChange(images.filter((_, i) => i !== index));

  const isFileDrag = (event: DragEvent) => Array.from(event.dataTransfer.types).includes('Files');

  return (
    <div>
      <div
        onDragOver={(event) => {
          if (!isFileDrag(event)) return;
          event.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(event) => {
          if (!isFileDrag(event)) return;
          event.preventDefault();
          setDragOver(false);
          void addFiles(event.dataTransfer.files);
        }}
        className={cn(
          'flex flex-col items-center justify-center gap-4 rounded-2xl border-2 border-dashed px-5 py-8 text-center transition-colors',
          dragOver ? 'border-accent bg-accent-soft' : 'border-ink-700 bg-ink-925',
        )}
      >
        <span className="flex size-14 items-center justify-center rounded-full bg-ink-800 text-accent-ink">
          <UploadIcon size={26} />
        </span>
        <div>
          <p className="hidden text-base font-semibold text-ink-50 sm:block">{t.admin.form.dropHere}</p>
          <p className="mt-1 text-sm text-ink-400">{t.admin.form.photoFormats}</p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
          <button
            type="button"
            onClick={() => fileInput.current?.click()}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-ink-50 px-5 text-[15px] font-semibold text-ink-950 transition-colors hover:bg-ink-100"
          >
            <ImageIcon size={20} />
            {t.admin.form.choosePhoto}
          </button>
          <button
            type="button"
            onClick={() => cameraInput.current?.click()}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-ink-600 px-5 text-[15px] font-semibold text-ink-100 transition-colors hover:border-ink-400 sm:hidden"
          >
            <CameraIcon size={20} />
            {t.admin.form.takePhoto}
          </button>
        </div>
        <input
          ref={fileInput}
          type="file"
          accept="image/*"
          multiple
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => {
            void addFiles(event.target.files);
            event.target.value = '';
          }}
        />
        <input
          ref={cameraInput}
          type="file"
          accept="image/*"
          capture="environment"
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => {
            void addFiles(event.target.files);
            event.target.value = '';
          }}
        />
        {progress && (
          <p role="status" className="flex items-center gap-2 text-sm font-medium text-ink-200">
            <span className="size-4 animate-spin rounded-full border-2 border-accent border-r-transparent" aria-hidden="true" />
            {t.admin.form.processing} ({progress.done}/{progress.total})
          </p>
        )}
      </div>

      {images.length > 0 && (
        <>
          <p className="mt-4 text-sm text-ink-400">{t.admin.form.photosHint}</p>
          <ul className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {images.map((image, index) => (
              <li
                key={keyOf(image)}
                draggable
                onDragStart={(event) => {
                  setDragIndex(index);
                  event.dataTransfer.effectAllowed = 'move';
                  event.dataTransfer.setData('text/plain', String(index));
                }}
                onDragEnd={() => setDragIndex(null)}
                onDragOver={(event) => {
                  if (dragIndex === null) return;
                  event.preventDefault();
                }}
                onDrop={(event) => {
                  if (dragIndex === null) return;
                  event.preventDefault();
                  move(dragIndex, index);
                  setDragIndex(null);
                }}
                className={cn(
                  'group relative overflow-hidden rounded-xl border bg-ink-900 transition-[opacity,border-color]',
                  index === 0 ? 'border-accent' : 'border-ink-700',
                  dragIndex === index && 'opacity-40',
                )}
              >
                <div className="aspect-square cursor-grab active:cursor-grabbing">
                  <ProductImage image={image} sizes="240px" className="size-full object-cover" />
                </div>
                {index === 0 && (
                  <span className="absolute left-2 top-2 rounded-full bg-accent px-2.5 py-1 text-[12px] font-bold text-accent-fg">
                    {t.admin.form.mainPhoto}
                  </span>
                )}
                <div className="flex items-center justify-between gap-1 border-t border-ink-800 bg-ink-900 p-1">
                  <div className="flex">
                    <TileButton label={t.admin.form.moveLeft} onClick={() => move(index, index - 1)} disabled={index === 0}>
                      <ChevronLeftIcon size={18} />
                    </TileButton>
                    <TileButton label={t.admin.form.moveRight} onClick={() => move(index, index + 1)} disabled={index === images.length - 1}>
                      <ChevronRightIcon size={18} />
                    </TileButton>
                  </div>
                  <TileButton label={t.admin.form.removePhoto} onClick={() => remove(index)} danger>
                    <TrashIcon size={18} />
                  </TileButton>
                </div>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

function TileButton({
  label,
  onClick,
  disabled,
  danger,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'flex size-11 items-center justify-center rounded-lg transition-colors disabled:opacity-30',
        danger ? 'text-ink-300 hover:bg-danger/15 hover:text-danger' : 'text-ink-300 hover:bg-ink-50/[0.06] hover:text-ink-50',
      )}
    >
      {children}
    </button>
  );
}
