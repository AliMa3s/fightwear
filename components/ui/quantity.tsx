'use client';

import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { MinusIcon, PlusIcon } from './icons';

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max: number;
  label: string;
  size?: 'sm' | 'md';
  className?: string;
}

export function QuantityStepper({ value, onChange, min = 1, max, label, size = 'md', className }: QuantityStepperProps) {
  const button = cn(
    'flex shrink-0 items-center justify-center text-ink-100 transition-colors hover:bg-ink-50/[0.06] disabled:pointer-events-none disabled:text-ink-600',
    size === 'sm' ? 'size-11' : 'size-12',
  );
  return (
    <div
      role="group"
      aria-label={label}
      className={cn('inline-flex items-center overflow-hidden rounded-lg border border-ink-700 bg-ink-900', className)}
    >
      <button type="button" className={button} onClick={() => onChange(Math.max(min, value - 1))} disabled={value <= min} aria-label={t.product.decrease}>
        <MinusIcon size={18} />
      </button>
      <output aria-live="polite" className={cn('min-w-8 text-center font-semibold tabular text-ink-50', size === 'sm' ? 'text-[15px]' : 'text-base')}>
        {value}
      </output>
      <button type="button" className={button} onClick={() => onChange(Math.min(max, value + 1))} disabled={value >= max} aria-label={t.product.increase}>
        <PlusIcon size={18} />
      </button>
    </div>
  );
}
