import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';

import { themeTokens, type ColorScheme, type ThemeTokens } from '@/theme/tokens';

export type ThemeMode = 'system' | ColorScheme;

interface ThemeContextValue {
  mode: ThemeMode;
  colorScheme: ColorScheme;
  colors: ThemeTokens;
  isReady: boolean;
  setMode: (mode: ThemeMode) => void;
}

const STORAGE_KEY = '@p3-vjezbe/theme-mode';
const ThemeContext = createContext<ThemeContextValue | null>(null);

export function AppThemeProvider({ children }: React.PropsWithChildren) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    let active = true;
    AsyncStorage.getItem(STORAGE_KEY)
      .then((storedMode) => {
        if (active && (storedMode === 'system' || storedMode === 'light' || storedMode === 'dark')) {
          setModeState(storedMode);
        }
      })
      .catch((error: unknown) => {
        console.error('Unable to load the saved theme preference.', error);
      })
      .finally(() => {
        if (active) setIsReady(true);
      });

    return () => {
      active = false;
    };
  }, []);

  const setMode = useCallback((nextMode: ThemeMode) => {
    setModeState(nextMode);
    AsyncStorage.setItem(STORAGE_KEY, nextMode).catch((error: unknown) => {
      console.error('Unable to save the theme preference.', error);
    });
  }, []);

  const colorScheme: ColorScheme =
    mode === 'system' ? (systemScheme === 'dark' ? 'dark' : 'light') : mode;
  const value = useMemo(
    () => ({ mode, colorScheme, colors: themeTokens[colorScheme], isReady, setMode }),
    [mode, colorScheme, isReady, setMode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useThemeContext() {
  const value = useContext(ThemeContext);
  if (!value) {
    throw new Error('useThemeContext must be used within an AppThemeProvider');
  }
  return value;
}
