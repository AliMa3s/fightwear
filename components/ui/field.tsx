'use client';

import {
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import { t } from '@/lib/i18n';
import { cn } from '@/lib/utils';
import { AlertIcon, CheckIcon, ChevronDownIcon } from './icons';

export const inputClasses =
  'h-12 w-full rounded-lg border border-ink-700 bg-ink-900 px-4 text-base text-ink-50 placeholder:text-ink-500 ' +
  'transition-[border-color,box-shadow,background-color] duration-150 hover:border-ink-600 ' +
  'focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent/15 focus-visible:outline-none ' +
  'aria-[invalid=true]:border-danger/80 aria-[invalid=true]:focus:ring-danger/15 disabled:opacity-50';

interface FieldShellProps {
  id: string;
  label: ReactNode;
  hint?: ReactNode;
  error?: string | null;
  optional?: boolean;
  className?: string;
  children: ReactNode;
  hideLabel?: boolean;
}

export function FieldShell({ id, label, hint, error, optional, className, children, hideLabel }: FieldShellProps) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <label htmlFor={id} className={cn('text-sm font-medium text-ink-200', hideLabel && 'sr-only')}>
        {label}
        {optional && <span className="ml-1.5 font-normal text-ink-400">({t.common.optional})</span>}
      </label>
      {children}
      {error ? (
        <p id={`${id}-error`} className="flex items-start gap-1.5 text-sm text-danger" role="alert">
          <AlertIcon size={16} className="mt-0.5 shrink-0" />
          {error}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-sm text-ink-400">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

function describedBy(id: string, error?: string | null, hint?: ReactNode) {
  if (error) return `${id}-error`;
  if (hint) return `${id}-hint`;
  return undefined;
}

interface TextFieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'prefix'> {
  label: ReactNode;
  hint?: ReactNode;
  error?: string | null;
  optional?: boolean;
  hideLabel?: boolean;
  prefix?: ReactNode;
  suffix?: ReactNode;
  containerClassName?: string;
}

export function TextField({
  label,
  hint,
  error,
  optional,
  hideLabel,
  prefix,
  suffix,
  containerClassName,
  className,
  id: idProp,
  ...props
}: TextFieldProps) {
  const generated = useId();
  const id = idProp ?? generated;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional} hideLabel={hideLabel} className={containerClassName}>
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex w-11 items-center justify-center text-ink-400">
            {prefix}
          </span>
        )}
        <input
          id={id}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(id, error, hint)}
          className={cn(inputClasses, prefix ? 'pl-11' : undefined, suffix ? 'pr-12' : undefined, className)}
          {...props}
        />
        {suffix && <span className="absolute inset-y-0 right-0 flex items-center pr-1">{suffix}</span>}
      </div>
    </FieldShell>
  );
}

interface TextAreaFieldProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label: ReactNode;
  hint?: ReactNode;
  error?: string | null;
  optional?: boolean;
}

export function TextAreaField({ label, hint, error, optional, className, id: idProp, ...props }: TextAreaFieldProps) {
  const generated = useId();
  const id = idProp ?? generated;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} optional={optional}>
      <textarea
        id={id}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(id, error, hint)}
        className={cn(inputClasses, 'h-auto min-h-28 py-3 leading-relaxed', className)}
        {...props}
      />
    </FieldShell>
  );
}

interface SelectFieldProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label: ReactNode;
  hint?: ReactNode;
  error?: string | null;
  hideLabel?: boolean;
  containerClassName?: string;
}

export function SelectField({
  label,
  hint,
  error,
  hideLabel,
  className,
  containerClassName,
  children,
  id: idProp,
  ...props
}: SelectFieldProps) {
  const generated = useId();
  const id = idProp ?? generated;
  return (
    <FieldShell id={id} label={label} hint={hint} error={error} hideLabel={hideLabel} className={containerClassName}>
      <Select id={id} aria-invalid={error ? true : undefined} aria-describedby={describedBy(id, error, hint)} className={className} {...props}>
        {children}
      </Select>
    </FieldShell>
  );
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select className={cn(inputClasses, 'appearance-none pr-11', className)} {...props}>
        {children}
      </select>
      <ChevronDownIcon
        size={18}
        className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-ink-400"
      />
    </div>
  );
}

interface CheckboxProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> {
  label: ReactNode;
  description?: ReactNode;
  error?: string | null;
}

export function Checkbox({ label, description, error, className, id: idProp, ...props }: CheckboxProps) {
  const generated = useId();
  const id = idProp ?? generated;
  return (
    <div className={className}>
      <label htmlFor={id} className="group flex min-h-11 cursor-pointer items-start gap-3 py-1.5">
        <span className="relative mt-0.5 flex size-6 shrink-0 items-center justify-center">
          <input
            id={id}
            type="checkbox"
            className="peer absolute inset-0 size-6 cursor-pointer appearance-none rounded-md border border-ink-500 bg-ink-900 transition-colors checked:border-accent checked:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent group-hover:border-ink-300"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${id}-error` : undefined}
            {...props}
          />
          <CheckIcon
            size={16}
            strokeWidth={3}
            className="pointer-events-none relative text-accent-fg opacity-0 transition-opacity peer-checked:opacity-100"
          />
        </span>
        <span className="flex flex-col gap-0.5">
          <span className="text-[15px] text-ink-100">{label}</span>
          {description && <span className="text-sm text-ink-400">{description}</span>}
        </span>
      </label>
      {error && (
        <p id={`${id}-error`} className="ml-9 flex items-center gap-1.5 text-sm text-danger" role="alert">
          <AlertIcon size={16} />
          {error}
        </p>
      )}
    </div>
  );
}

interface SwitchProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label: ReactNode;
  description?: ReactNode;
  hideLabel?: boolean;
  disabled?: boolean;
  className?: string;
  size?: 'md' | 'lg';
}

/** An on/off switch with a large tap target. */
export function Switch({ checked, onChange, label, description, hideLabel, disabled, className, size = 'md' }: SwitchProps) {
  const id = useId();
  const track = size === 'lg' ? 'h-8 w-14' : 'h-7 w-12';
  const knob = size === 'lg' ? 'size-6 data-[on=true]:translate-x-6' : 'size-5 data-[on=true]:translate-x-5';
  return (
    <div className={cn('flex items-center justify-between gap-4', className)}>
      {!hideLabel && (
        <label htmlFor={id} className="flex min-w-0 flex-col gap-0.5">
          <span className="text-[15px] font-medium text-ink-50">{label}</span>
          {description && <span className="text-sm text-ink-400">{description}</span>}
        </label>
      )}
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={hideLabel && typeof label === 'string' ? label : undefined}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className="group relative -m-2 inline-flex shrink-0 items-center p-2 disabled:opacity-50"
      >
        <span
          data-on={checked}
          className={cn(
            'flex items-center rounded-full border p-[3px] transition-colors duration-200',
            track,
            checked ? 'border-accent bg-accent' : 'border-ink-600 bg-ink-750 group-hover:border-ink-500',
          )}
        >
          <span
            data-on={checked}
            className={cn(
              'rounded-full shadow-sm transition-transform duration-300 ease-[var(--ease-spring)]',
              knob,
              checked ? 'bg-accent-fg' : 'bg-knob shadow-[0_1px_2px_rgb(0_0_0/0.3)]',
            )}
          />
        </span>
      </button>
    </div>
  );
}

interface RadioCardProps {
  name: string;
  value: string;
  checked: boolean;
  onChange: (value: string) => void;
  title: ReactNode;
  description?: ReactNode;
  aside?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

/** A large selectable card backed by a native radio input. */
export function RadioCard({ name, value, checked, onChange, title, description, aside, icon, className }: RadioCardProps) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={cn(
        'relative flex min-h-16 cursor-pointer items-center gap-4 rounded-xl border p-4 transition-[border-color,background-color,box-shadow] duration-200',
        checked
          ? 'border-accent bg-accent-soft shadow-[inset_0_0_0_1px_var(--accent)]'
          : 'border-ink-700 bg-ink-900 hover:border-ink-500',
        'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent',
        className,
      )}
    >
      <input
        id={id}
        type="radio"
        name={name}
        value={value}
        checked={checked}
        onChange={() => onChange(value)}
        className="sr-only"
      />
      <span
        aria-hidden="true"
        className={cn(
          'flex size-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors',
          checked ? 'border-accent' : 'border-ink-500',
        )}
      >
        <span className={cn('size-2.5 rounded-full bg-accent transition-transform', checked ? 'scale-100' : 'scale-0')} />
      </span>
      {icon && <span className={cn('shrink-0', checked ? 'text-accent-ink' : 'text-ink-300')}>{icon}</span>}
      <span className="flex min-w-0 flex-1 flex-col gap-0.5">
        <span className="font-semibold text-ink-50">{title}</span>
        {description && <span className="text-sm text-ink-400">{description}</span>}
      </span>
      {aside && <span className="shrink-0 text-right font-semibold text-ink-50">{aside}</span>}
    </label>
  );
}

interface SegmentedProps<T extends string> {
  value: T;
  onChange: (value: T) => void;
  options: Array<{ value: T; label: ReactNode }>;
  label: string;
  className?: string;
}

export function Segmented<T extends string>({ value, onChange, options, label, className }: SegmentedProps<T>) {
  return (
    <div role="radiogroup" aria-label={label} className={cn('inline-flex rounded-xl border border-ink-700 bg-ink-900 p-1', className)}>
      {options.map((option) => {
        const active = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(option.value)}
            className={cn(
              'min-h-11 flex-1 rounded-lg px-4 text-[15px] font-medium transition-colors',
              active ? 'bg-ink-50 text-ink-950' : 'text-ink-300 hover:text-ink-50',
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
