import { useColorScheme } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { ColorTokens, darkColors, lightColors } from './tokens';
import { ResolvedTheme, resolveTheme } from './resolveTheme';

export function useResolvedTheme(): ResolvedTheme {
  const themeMode = useAppStore(s => s.themeMode);
  const osScheme = useColorScheme();
  return resolveTheme(themeMode, osScheme);
}

export function useThemeColors(): ColorTokens {
  const resolved = useResolvedTheme();
  return resolved === 'dark' ? darkColors : lightColors;
}
