'use client';

import { useTheme } from '@/lib/hooks/use-theme';
import { t } from '@/lib/i18n';
import type { ThemePreference } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { MoonIcon, SunIcon } from './icons';

/** One-tap switch between light (default) and dark. */
export function ThemeToggle({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  const toDark = theme === 'light';
  const label = toDark ? t.theme.switchToDark : t.theme.switchToLight;
  return (
    <button
      type="button"
      onClick={() => setTheme(toDark ? 'dark' : 'light')}
      aria-label={label}
      title={label}
      className={cn(
        'relative inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink-100 transition-[background-color,transform] duration-200 hover:bg-ink-50/[0.08] active:scale-95',
        className,
      )}
    >
      {/* Both icons are rendered; CSS shows the right one, so there is no flash before hydration. */}
      <MoonIcon size={21} className="[[data-theme=dark]_&]:hidden" />
      <SunIcon size={22} className="hidden [[data-theme=dark]_&]:block" />
    </button>
  );
}

const OPTIONS: Array<{ value: ThemePreference; label: string; icon: typeof SunIcon }> = [
  { value: 'light', label: t.theme.light, icon: SunIcon },
  { value: 'dark', label: t.theme.dark, icon: MoonIcon },
];

/** Light / dark choice for the footer and the mobile menu. */
export function ThemeSwitcher({ className }: { className?: string }) {
  const { theme, setTheme } = useTheme();
  return (
    <div className={className}>
      <div role="radiogroup" aria-label={t.theme.label} className="inline-flex w-full rounded-xl border border-ink-700 bg-ink-900 p-1">
        {OPTIONS.map(({ value, label, icon: Icon }) => {
          const active = theme === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setTheme(value)}
              className={cn(
                'flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-colors',
                active ? 'bg-ink-50 text-ink-950' : 'text-ink-300 hover:text-ink-50',
              )}
            >
              <Icon size={16} />
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
