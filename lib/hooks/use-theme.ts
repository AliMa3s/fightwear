'use client';

import { useSyncExternalStore } from 'react';
import {
  setThemePreference,
  subscribeTheme,
  themeSnapshot,
  type ResolvedTheme,
  type ThemePreference,
} from '@/lib/theme';

export function useTheme() {
  const snapshot = useSyncExternalStore(subscribeTheme, themeSnapshot, () => 'system:dark');
  const [preference, resolved] = snapshot.split(':') as [ThemePreference, ResolvedTheme];
  return { preference, resolved, setPreference: setThemePreference };
}
