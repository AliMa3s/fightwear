/**
 * Light / dark mode. The site always starts in light mode; visitors can switch to dark,
 * and that choice is remembered in this browser. Applied as <html data-theme="light|dark">.
 */
import { siteConfig } from '@/config/site';

export type ThemePreference = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'fastgear:theme';

/**
 * Runs in <head> before the first paint, so there is never a flash of the wrong theme.
 * Kept tiny and dependency-free on purpose.
 */
export const themeInitScript = `(function(){var t='light';try{if(localStorage.getItem('${THEME_STORAGE_KEY}')==='dark')t='dark';}catch(e){}document.documentElement.setAttribute('data-theme',t);})();`;

const listeners = new Set<() => void>();

export function readThemePreference(): ThemePreference {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

function applyTheme() {
  const theme = readThemePreference();
  document.documentElement.setAttribute('data-theme', theme);
  const color = theme === 'dark' ? siteConfig.backgroundColor : siteConfig.backgroundColorLight;
  document.querySelectorAll('meta[name="theme-color"]').forEach((meta) => meta.setAttribute('content', color));
}

export function setThemePreference(preference: ThemePreference) {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Private mode: the choice still applies to this page view.
  }
  applyTheme();
  listeners.forEach((listener) => listener());
}

/** For useSyncExternalStore: notifies on own changes and on changes in other tabs. */
export function subscribeTheme(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key === THEME_STORAGE_KEY || event.key === null) {
      applyTheme();
      listener();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener('storage', onStorage);
  };
}

export function themeSnapshot(): ThemePreference {
  return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
}
