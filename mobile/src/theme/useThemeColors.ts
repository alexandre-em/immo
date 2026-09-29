import { useColorScheme } from 'react-native';
import { useAppStore } from '../store/useAppStore';
import { ColorTokens, darkColors, lightColors } from './tokens';
import { resolveTheme } from './resolveTheme';

export function useThemeColors(): ColorTokens {
  const themeMode = useAppStore(s => s.themeMode);
  const osScheme = useColorScheme();
  const resolved = resolveTheme(themeMode, osScheme);
  return resolved === 'dark' ? darkColors : lightColors;
}
