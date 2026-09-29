export type ThemeMode = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export function resolveTheme(
  mode: ThemeMode,
  osScheme: 'light' | 'dark' | null | undefined,
): ResolvedTheme {
  if (mode === 'light' || mode === 'dark') return mode;
  return osScheme === 'dark' ? 'dark' : 'light';
}
