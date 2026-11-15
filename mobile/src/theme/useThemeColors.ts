import { useColorScheme } from 'react-native';
import { ColorTokens, darkColors, lightColors } from './tokens';
import { ResolvedTheme, resolveTheme, ThemeMode } from './resolveTheme';

export function useResolvedTheme(mode: ThemeMode = 'system'): ResolvedTheme {
  const osScheme = useColorScheme();
  return resolveTheme(mode, osScheme);
}

export function useThemeColors(mode: ThemeMode = 'system'): ColorTokens {
  const resolved = useResolvedTheme(mode);
  return resolved === 'dark' ? darkColors : lightColors;
}
