'use client';

import { useSyncExternalStore } from 'react';
import { setThemePreference, subscribeTheme, themeSnapshot, type ThemePreference } from '@/lib/theme';

export function useTheme() {
  const theme = useSyncExternalStore<ThemePreference>(subscribeTheme, themeSnapshot, () => 'light');
  return { theme, setTheme: setThemePreference };
}
