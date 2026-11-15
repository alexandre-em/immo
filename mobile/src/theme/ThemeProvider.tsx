import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

import { darkColors, lightColors, type ColorTokens } from './tokens';
import {
  resolveTheme,
  type ResolvedTheme,
  type ThemeMode,
} from './resolveTheme';

export const THEME_STORAGE_KEY = '@carnet_immo/theme_mode';

export interface ThemeContextValue {
  /** Mode configuré ('light' | 'dark' | 'system') */
  themeMode: ThemeMode;
  /** Thème effectif résolu ('light' | 'dark') */
  resolvedTheme: ResolvedTheme;
  /** Palette de couleurs active (tokens V2) */
  colors: ColorTokens;
  /** Indique si le thème résolu est sombre */
  isDark: boolean;
  /** Indique si le thème est en cours de chargement depuis AsyncStorage */
  isLoading: boolean;
  /** Modifie le mode de thème et le persiste dans AsyncStorage */
  setThemeMode: (mode: ThemeMode) => void;
  /** Bascule entre le mode clair et le mode sombre */
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export interface ThemeProviderProps {
  children: React.ReactNode;
  /**
   * Mode initial utilisé lorsque la persistance est désactivée
   * (par défaut: thème du device)
   */
  initialMode?: ThemeMode;
  /**
   * Mode contrôlé depuis l'extérieur (ex: barre d'outils Storybook).
   * Lorsqu'il est défini, il prend le pas sur le state interne et désactive le chargement initial.
   */
  mode?: ThemeMode;
  /**
   * Active ou désactive la persistance AsyncStorage (par défaut: true).
   * Utile à désactiver dans Storybook ou certains tests.
   */
  persist?: boolean;
}

const isValidThemeMode = (value: string | null): value is ThemeMode =>
  value === 'light' || value === 'dark' || value === 'system';

export const ThemeProvider: React.FC<ThemeProviderProps> = ({
  children,
  initialMode,
  mode: controlledMode,
  persist = true,
}) => {
  const systemScheme = useColorScheme();
  const systemSchemeRef = useRef(systemScheme);
  systemSchemeRef.current = systemScheme;

  const shouldPersist = persist && controlledMode === undefined;
  const defaultDeviceTheme: ResolvedTheme = resolveTheme(
    'system',
    systemScheme,
  );

  const [internalMode, setInternalMode] = useState<ThemeMode>(
    initialMode ?? defaultDeviceTheme,
  );
  const [isLoading, setIsLoading] = useState<boolean>(shouldPersist);

  useEffect(() => {
    if (!shouldPersist) {
      setIsLoading(false);
      return;
    }

    let isMounted = true;

    const loadStoredTheme = async () => {
      try {
        const stored = await AsyncStorage.getItem(THEME_STORAGE_KEY);
        if (!isMounted) {
          return;
        }

        if (isValidThemeMode(stored)) {
          setInternalMode(stored);
        } else {
          const deviceTheme = resolveTheme('system', systemSchemeRef.current);
          setInternalMode(deviceTheme);
          await AsyncStorage.setItem(THEME_STORAGE_KEY, deviceTheme);
        }
      } catch {
        // Fallback silencieux sur le thème du device si AsyncStorage échoue
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    loadStoredTheme();

    return () => {
      isMounted = false;
    };
  }, [shouldPersist]);

  const setThemeMode = useCallback(
    (nextMode: ThemeMode) => {
      setInternalMode(nextMode);
      if (persist) {
        AsyncStorage.setItem(THEME_STORAGE_KEY, nextMode).catch(() => {
          // Ignore storage write errors
        });
      }
    },
    [persist],
  );

  const activeMode: ThemeMode = controlledMode ?? internalMode;
  const resolvedTheme: ResolvedTheme = resolveTheme(activeMode, systemScheme);
  const isDark = resolvedTheme === 'dark';
  const colors = isDark ? darkColors : lightColors;

  const toggleTheme = useCallback(() => {
    const nextMode: ThemeMode = resolvedTheme === 'dark' ? 'light' : 'dark';
    setThemeMode(nextMode);
  }, [resolvedTheme, setThemeMode]);

  const value = useMemo<ThemeContextValue>(
    () => ({
      themeMode: activeMode,
      resolvedTheme,
      colors,
      isDark,
      isLoading,
      setThemeMode,
      toggleTheme,
    }),
    [
      activeMode,
      resolvedTheme,
      colors,
      isDark,
      isLoading,
      setThemeMode,
      toggleTheme,
    ],
  );

  if (isLoading) {
    return null;
  }

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
};

const NOOP = () => {};

/**
 * Hook complet donnant accès au thème actif, aux couleurs V2 et aux actions de changement de thème.
 * Fonctionne également hors ThemeProvider (fallback sur le thème système pour les tests unitaires isolés).
 */
export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  const systemScheme = useColorScheme();
  const fallbackResolved = resolveTheme('system', systemScheme);
  const fallbackIsDark = fallbackResolved === 'dark';

  return useMemo<ThemeContextValue>(() => {
    if (context) {
      return context;
    }
    return {
      themeMode: 'system',
      resolvedTheme: fallbackResolved,
      colors: fallbackIsDark ? darkColors : lightColors,
      isDark: fallbackIsDark,
      isLoading: false,
      setThemeMode: NOOP,
      toggleTheme: NOOP,
    };
  }, [context, fallbackResolved, fallbackIsDark]);
}
