'use client';

import { createContext, useCallback, useContext, useMemo, useRef, useState, type ReactNode } from 'react';
import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { AlertIcon, CheckCircleIcon, CloseIcon, InfoIcon } from './icons';

export interface ToastOptions {
  title: string;
  description?: string;
  tone?: 'success' | 'info' | 'error';
  /** Optional visual, e.g. a product thumbnail. */
  media?: ReactNode;
  action?: { label: string; onClick: () => void };
  duration?: number;
}

interface ToastItem extends ToastOptions {
  id: number;
}

const ToastContext = createContext<((options: ToastOptions) => void) | null>(null);

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const counter = useRef(0);
  const timers = useRef(new Map<number, ReturnType<typeof setTimeout>>());

  const dismiss = useCallback((id: number) => {
    setToasts((list) => list.filter((toast) => toast.id !== id));
    const timer = timers.current.get(id);
    if (timer) clearTimeout(timer);
    timers.current.delete(id);
  }, []);

  const show = useCallback(
    (options: ToastOptions) => {
      counter.current += 1;
      const id = counter.current;
      setToasts((list) => [...list.slice(-2), { ...options, id }]);
      const timer = setTimeout(() => dismiss(id), options.duration ?? (options.action ? 5000 : 3500));
      timers.current.set(id, timer);
    },
    [dismiss],
  );

  const value = useMemo(() => show, [show]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="pointer-events-none fixed inset-x-0 top-[calc(var(--header-h)+2.75rem)] z-[60] flex flex-col items-center gap-2 px-4 sm:items-end sm:px-6"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role={toast.tone === 'error' ? 'alert' : 'status'}
            className="pointer-events-auto flex w-full max-w-sm animate-toast-in items-center gap-3 rounded-xl border border-ink-700 bg-ink-850/95 p-3 pr-2 shadow-2xl shadow-black/40 backdrop-blur-md"
          >
            {toast.media ?? (
              <span
                className={cn(
                  'flex size-10 shrink-0 items-center justify-center rounded-full',
                  toast.tone === 'error' ? 'bg-danger/15 text-danger' : toast.tone === 'info' ? 'bg-info/15 text-info' : 'bg-success/15 text-success',
                )}
              >
                {toast.tone === 'error' ? <AlertIcon size={20} /> : toast.tone === 'info' ? <InfoIcon size={20} /> : <CheckCircleIcon size={20} />}
              </span>
            )}
            <div className="min-w-0 flex-1 py-0.5">
              <p className="text-[15px] font-semibold leading-snug text-ink-50">{toast.title}</p>
              {toast.description && <p className="mt-0.5 text-sm leading-snug text-ink-300">{toast.description}</p>}
            </div>
            {toast.action && (
              <button
                type="button"
                onClick={() => {
                  toast.action?.onClick();
                  dismiss(toast.id);
                }}
                className="min-h-11 shrink-0 rounded-lg px-3 text-sm font-semibold text-accent-ink transition-colors hover:bg-ink-50/5"
              >
                {toast.action.label}
              </button>
            )}
            <button
              type="button"
              onClick={() => dismiss(toast.id)}
              aria-label={t.common.close}
              className="flex size-9 shrink-0 items-center justify-center rounded-full text-ink-400 transition-colors hover:bg-ink-50/5 hover:text-ink-100"
            >
              <CloseIcon size={18} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast must be used inside <ToastProvider>');
  return context;
}
