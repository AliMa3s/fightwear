import Link from 'next/link';
import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils';

export type ButtonVariant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success' | 'subtle' | 'dark';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface StyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  /** "display": condensed uppercase (shop). "body": calm sentence case (admin, forms). */
  font?: 'display' | 'body';
  /** "sharp": shop look. "soft": rounder (admin). */
  shape?: 'sharp' | 'soft' | 'pill';
  block?: boolean;
}

const base =
  'relative inline-flex select-none items-center justify-center gap-2 whitespace-nowrap font-semibold ' +
  'transition-[background-color,border-color,color,box-shadow,transform,opacity] duration-200 ease-out ' +
  'active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45 aria-disabled:pointer-events-none aria-disabled:opacity-45';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-accent-fg hover:bg-accent-hover shadow-[0_10px_30px_-14px_var(--accent)]',
  secondary: 'bg-ink-50 text-ink-950 hover:bg-ink-100',
  outline: 'border border-ink-600 bg-transparent text-ink-50 hover:border-ink-300 hover:bg-ink-50/[0.04]',
  ghost: 'bg-transparent text-ink-200 hover:bg-ink-50/[0.06] hover:text-ink-50',
  subtle: 'bg-ink-800 text-ink-50 hover:bg-ink-750',
  danger: 'border border-danger/40 bg-danger/10 text-danger hover:bg-danger/20',
  success: 'bg-success text-ink-950 hover:brightness-110',
  dark: 'bg-ink-950 text-ink-50 hover:bg-ink-850',
};

const sizes: Record<'display' | 'body', Record<ButtonSize, string>> = {
  display: {
    sm: 'h-11 px-5 text-[15px] tracking-[0.06em]',
    md: 'h-12 px-6 text-[17px] tracking-[0.06em]',
    lg: 'h-14 px-8 text-[19px] tracking-[0.06em]',
  },
  body: {
    sm: 'h-11 px-4 text-sm',
    md: 'h-12 px-5 text-[15px]',
    lg: 'h-14 px-6 text-base',
  },
};

const shapes = {
  sharp: 'rounded-[6px]',
  soft: 'rounded-xl',
  pill: 'rounded-full',
};

export function buttonClasses({
  variant = 'primary',
  size = 'md',
  font = 'display',
  shape = 'sharp',
  block = false,
}: StyleProps = {}) {
  return cn(
    base,
    variants[variant],
    sizes[font][size],
    shapes[shape],
    font === 'display' ? 'font-display uppercase font-bold' : 'font-sans',
    block && 'w-full',
  );
}

function Spinner() {
  return (
    <span
      aria-hidden="true"
      className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent motion-reduce:animate-none"
    />
  );
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, StyleProps {
  loading?: boolean;
  icon?: ReactNode;
}

export function Button({
  variant,
  size,
  font,
  shape,
  block,
  loading = false,
  icon,
  className,
  children,
  disabled,
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(buttonClasses({ variant, size, font, shape, block }), className)}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <Spinner /> : icon}
      {children}
    </button>
  );
}

interface ButtonLinkProps extends AnchorHTMLAttributes<HTMLAnchorElement>, StyleProps {
  href: string;
  icon?: ReactNode;
  external?: boolean;
}

export function ButtonLink({
  href,
  variant,
  size,
  font,
  shape,
  block,
  icon,
  external = false,
  className,
  children,
  ...props
}: ButtonLinkProps) {
  const classes = cn(buttonClasses({ variant, size, font, shape, block }), className);
  if (external) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer" className={classes} {...props}>
        {icon}
        {children}
      </a>
    );
  }
  return (
    <Link href={href} className={classes} {...props}>
      {icon}
      {children}
    </Link>
  );
}

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  variant?: 'ghost' | 'subtle' | 'outline';
}

/** Square 44px icon button with an accessible label. */
export function IconButton({ label, variant = 'ghost', className, children, type = 'button', ...props }: IconButtonProps) {
  return (
    <button
      type={type}
      aria-label={label}
      title={label}
      className={cn(
        'relative inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-[background-color,color,transform] duration-200 active:scale-95 disabled:pointer-events-none disabled:opacity-40',
        variant === 'ghost' && 'text-ink-100 hover:bg-ink-50/[0.08]',
        variant === 'subtle' && 'bg-ink-800 text-ink-100 hover:bg-ink-750',
        variant === 'outline' && 'border border-ink-600 text-ink-100 hover:border-ink-400',
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}
