'use client';

import { useTheme } from '@/lib/hooks/use-theme';
import { t } from '@/lib/i18n';
import type { ThemePreference } from '@/lib/theme';
import { cn } from '@/lib/utils';
import { MonitorIcon, MoonIcon, SunIcon } from './icons';

/** One-tap switch between light and dark (overrides the device setting). */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolved, setPreference } = useTheme();
  const toDark = resolved === 'light';
  const label = toDark ? t.theme.switchToDark : t.theme.switchToLight;
  return (
    <button
      type="button"
      onClick={() => setPreference(toDark ? 'dark' : 'light')}
      aria-label={label}
      title={label}
      className={cn(
        'relative inline-flex size-11 shrink-0 items-center justify-center rounded-full text-ink-100 transition-[background-color,transform] duration-200 hover:bg-ink-50/[0.08] active:scale-95',
        className,
      )}
    >
      {/* Both icons are rendered; CSS shows the right one, so there is no flash before hydration. */}
      <MoonIcon size={21} className="hidden [[data-theme=light]_&]:block" />
      <SunIcon size={22} className="[[data-theme=light]_&]:hidden" />
    </button>
  );
}

const OPTIONS: Array<{ value: ThemePreference; label: string; icon: typeof SunIcon }> = [
  { value: 'system', label: t.theme.system, icon: MonitorIcon },
  { value: 'light', label: t.theme.light, icon: SunIcon },
  { value: 'dark', label: t.theme.dark, icon: MoonIcon },
];

/** Three-way choice: follow the device, always light, always dark. */
export function ThemeSwitcher({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { preference, setPreference } = useTheme();
  return (
    <div className={className}>
      <div role="radiogroup" aria-label={t.theme.label} className="inline-flex w-full rounded-xl border border-ink-700 bg-ink-900 p-1">
        {OPTIONS.map(({ value, label, icon: Icon }) => {
          const active = preference === value;
          return (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => setPreference(value)}
              className={cn(
                'flex min-h-10 flex-1 items-center justify-center gap-1.5 rounded-lg px-2.5 text-sm font-medium transition-colors',
                active ? 'bg-ink-50 text-ink-950' : 'text-ink-300 hover:text-ink-50',
              )}
            >
              <Icon size={16} />
              <span className={cn(compact && 'sr-only')}>{label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
