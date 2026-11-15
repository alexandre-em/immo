import { type ColorTokens } from './tokens';
import { type ResolvedTheme } from './resolveTheme';
import {
  ThemeProvider,
  THEME_STORAGE_KEY,
  useTheme,
  type ThemeContextValue,
  type ThemeProviderProps,
} from './ThemeProvider';

export {
  ThemeProvider,
  THEME_STORAGE_KEY,
  useTheme,
  type ThemeContextValue,
  type ThemeProviderProps,
};

/**
 * Retourne le thème résolu actuel ('light' | 'dark').
 */
export function useResolvedTheme(): ResolvedTheme {
  return useTheme().resolvedTheme;
}

/**
 * Retourne la palette de couleurs active (tokens V2) selon le thème actif.
 */
export function useThemeColors(): ColorTokens {
  return useTheme().colors;
}
