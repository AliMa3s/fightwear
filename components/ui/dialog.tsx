'use client';

import { useEffect, useId, useRef, type CSSProperties, type ReactNode } from 'react';
import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { IconButton } from './button';
import { CloseIcon } from './icons';

export type DialogSide = 'right' | 'left' | 'bottom' | 'top' | 'center';

interface DialogProps {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  /** Visually hide the title (it stays available for screen readers). */
  hideTitle?: boolean;
  description?: ReactNode;
  side?: DialogSide;
  children: ReactNode;
  footer?: ReactNode;
  /** Width for centered dialogs, e.g. "40rem". */
  width?: string;
  className?: string;
  bodyClassName?: string;
  headerAside?: ReactNode;
  /** Hide the built-in close button (render your own). */
  hideClose?: boolean;
  /** "display": condensed uppercase (shop). "plain": calm sentence case (admin). */
  titleStyle?: 'display' | 'plain';
}

/**
 * Accessible modal built on the native <dialog> element:
 * focus trapping, Esc to close, inert background and smooth enter/exit.
 */
export function Dialog({
  open,
  onClose,
  title,
  hideTitle,
  description,
  side = 'center',
  children,
  footer,
  width,
  className,
  bodyClassName,
  headerAside,
  hideClose,
  titleStyle = 'display',
}: DialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const panel = {
    right: 'h-full border-l border-ink-800',
    left: 'h-full border-r border-ink-800',
    bottom: 'max-h-[88dvh] rounded-t-[1.25rem] border-t border-ink-750',
    top: 'max-h-[85dvh] border-b border-ink-800',
    center: 'max-h-[calc(100dvh-2rem)] rounded-2xl border border-ink-750 shadow-2xl shadow-black/50',
  }[side];

  return (
    <dialog
      ref={ref}
      data-side={side}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      className={cn('fg-dialog', className)}
      style={width ? ({ '--dialog-width': width } as CSSProperties) : undefined}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className={cn('flex w-full flex-col overflow-hidden bg-ink-900 text-ink-100', panel)}>
        {side === 'bottom' && (
          <div aria-hidden="true" className="flex justify-center pt-2.5">
            <span className="h-1 w-10 rounded-full bg-ink-600" />
          </div>
        )}
        <header
          className={cn(
            'flex shrink-0 items-center gap-3 px-5 sm:px-6',
            hideTitle && hideClose
              ? 'sr-only'
              : hideTitle
                ? 'absolute right-2 top-2 z-10 px-0 sm:px-0'
                : side === 'bottom'
                  ? 'pb-2 pt-2'
                  : 'min-h-16 border-b border-ink-800 py-3',
          )}
        >
          <div className={cn('min-w-0 flex-1', hideTitle && 'sr-only')}>
            <h2
              id={titleId}
              className={cn(
                'text-ink-50',
                titleStyle === 'display' ? 'heading text-2xl' : 'text-xl font-semibold tracking-tight',
              )}
            >
              {title}
            </h2>
            {description && (
              <p id={descriptionId} className="mt-1 text-sm text-ink-400">
                {description}
              </p>
            )}
          </div>
          {headerAside}
          {!hideClose && (
            <IconButton label={t.common.close} onClick={onClose} className="-mr-2">
              <CloseIcon />
            </IconButton>
          )}
        </header>
        <div className={cn('min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 sm:px-6', bodyClassName)}>{children}</div>
        {footer && (
          <footer className="shrink-0 border-t border-ink-800 bg-ink-900 px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4 sm:px-6">
            {footer}
          </footer>
        )}
      </div>
    </dialog>
  );
}

interface ConfirmDialogProps {
  open: boolean;
  onClose: () => void;
  onConfirm: () => void | Promise<void>;
  title: string;
  text: ReactNode;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'danger' | 'default';
  busy?: boolean;
}

export function ConfirmDialog({
  open,
  onClose,
  onConfirm,
  title,
  text,
  confirmLabel,
  cancelLabel = t.common.cancel,
  tone = 'danger',
  busy,
}: ConfirmDialogProps) {
  return (
    <Dialog open={open} onClose={onClose} title={title} width="28rem" bodyClassName="py-5" titleStyle="plain">
      <p className="text-[15px] leading-relaxed text-ink-300">{text}</p>
      <div className="mt-6 flex flex-col-reverse gap-3 pb-1 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          className="min-h-12 rounded-xl border border-ink-600 px-5 text-[15px] font-semibold text-ink-100 transition-colors hover:border-ink-400"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          disabled={busy}
          onClick={() => void onConfirm()}
          className={cn(
            'min-h-12 rounded-xl px-5 text-[15px] font-semibold transition-[background-color,opacity] disabled:opacity-60',
            tone === 'danger' ? 'bg-danger text-ink-950 hover:brightness-110' : 'bg-accent text-accent-fg hover:bg-accent-hover',
          )}
        >
          {confirmLabel}
        </button>
      </div>
    </Dialog>
  );
}
