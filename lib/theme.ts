/**
 * Light / dark mode. By default the site follows the device setting
 * (prefers-color-scheme); visitors can override it, and that choice is remembered
 * in this browser. The theme is applied as <html data-theme="light|dark">.
 */
import { siteConfig } from '@/config/site';

export type ThemePreference = 'system' | 'light' | 'dark';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'fastgear:theme';

/**
 * Runs in <head> before the first paint, so there is never a flash of the wrong theme.
 * Kept tiny and dependency-free on purpose.
 */
export const themeInitScript = `(function(){try{var p=localStorage.getItem('${THEME_STORAGE_KEY}');var t=p==='light'||p==='dark'?p:(window.matchMedia('(prefers-color-scheme: light)').matches?'light':'dark');document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`;

const listeners = new Set<() => void>();

export function readThemePreference(): ThemePreference {
  try {
    const value = window.localStorage.getItem(THEME_STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : 'system';
  } catch {
    return 'system';
  }
}

function systemTheme(): ResolvedTheme {
  return window.matchMedia('(prefers-color-scheme: light)').matches ? 'light' : 'dark';
}

export function resolveTheme(preference: ThemePreference): ResolvedTheme {
  return preference === 'system' ? systemTheme() : preference;
}

function applyTheme() {
  const theme = resolveTheme(readThemePreference());
  document.documentElement.setAttribute('data-theme', theme);
  const color = theme === 'light' ? siteConfig.backgroundColorLight : siteConfig.backgroundColor;
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute('content', color));
}

export function setThemePreference(preference: ThemePreference) {
  try {
    if (preference === 'system') window.localStorage.removeItem(THEME_STORAGE_KEY);
    else window.localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Private mode: the choice still applies to this page view.
  }
  applyTheme();
  listeners.forEach((listener) => listener());
}

/** For useSyncExternalStore: notifies on own changes, device changes and other tabs. */
export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener);
  const media = window.matchMedia('(prefers-color-scheme: light)');
  const onSystemChange = () => {
    if (readThemePreference() === 'system') applyTheme();
    listener();
  };
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) {
      applyTheme();
      listener();
    }
  };
  // Fallback for browsers that don't report device theme changes: re-check on return to the tab.
  const onVisible = () => {
    if (document.visibilityState === 'visible') onSystemChange();
  };
  media.addEventListener('change', onSystemChange);
  window.addEventListener('storage', onStorage);
  window.addEventListener('focus', onSystemChange);
  document.addEventListener('visibilitychange', onVisible);
  return () => {
    listeners.delete(listener);
    media.removeEventListener('change', onSystemChange);
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('focus', onSystemChange);
    document.removeEventListener('visibilitychange', onVisible);
  };
}

/** Snapshot as one primitive string: "<preference>:<resolved>". */
export function themeSnapshot(): string {
  const preference = readThemePreference();
  const resolved = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
  return `${preference}:${resolved}`;
}
