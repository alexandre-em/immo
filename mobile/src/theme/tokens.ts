export interface ColorTokens {
  bg: string;
  surface: string;
  surface2: string;
  ink: string;
  inkMuted: string;
  line: string;
  accent: string;
  accentStrong: string;
  accentSoft: string;
  good: string;
  goodSoft: string;
  warn: string;
  warnSoft: string;
  critical: string;
  criticalSoft: string;
  accentDeep: string;
  accentDeepSoft: string;
  white: string;
}

export const lightColors: ColorTokens = {
  bg: '#F3F4F6',
  surface: '#FFFFFF',
  surface2: '#EBEDF1',

  ink: '#14181F',
  inkMuted: '#5B6270',
  line: '#DEE1E6',

  accent: '#0284C7',
  accentStrong: '#075985',
  accentSoft: '#E0F2FE',

  good: '#2F7A4E',
  goodSoft: '#E4EFE8',

  warn: '#B8862F',
  warnSoft: '#F5EBDA',

  critical: '#B33F3F',
  criticalSoft: '#F6E4E2',

  accentDeep: '#0C4A6E',
  accentDeepSoft: '#DCEAF3',

  white: '#FFFFFF',
};

export const darkColors: ColorTokens = {
  bg: '#10141A',
  surface: '#181D24',
  surface2: '#222831',

  ink: '#ECEEF1',
  inkMuted: '#9AA3AF',
  line: '#2B323C',

  accent: '#38BDF8',
  accentStrong: '#7DD3FC',
  accentSoft: '#12303F',

  good: '#4ADE80',
  goodSoft: '#143621',

  warn: '#F2B84B',
  warnSoft: '#3A2C12',

  critical: '#F2726B',
  criticalSoft: '#3A1E1C',

  accentDeep: '#5FA8CC',
  accentDeepSoft: '#14324A',

  white: '#FFFFFF',
};

export const fonts = {
  display: 'PlusJakartaSans-Bold',
  displayExtraBold: 'PlusJakartaSans-ExtraBold',
  semibold: 'PlusJakartaSans-SemiBold',
  medium: 'PlusJakartaSans-Medium',
  regular: 'PlusJakartaSans-Regular',
  mono: 'IBMPlexMono-Medium',
  monoSemibold: 'IBMPlexMono-SemiBold',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const radius = {
  sm: 8,
  md: 10,
  lg: 12,
  pill: 20,
  circle: 999,
} as const;
