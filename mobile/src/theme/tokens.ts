/**
 * Carnet Immo - Design System Tokens V2
 * Source de vérité unique pour les couleurs, formes, typographies et espacements.
 */

export interface ColorTokens {
  // --- Nouveaux tokens V2 ---
  crepi: string;
  papier: string;
  trait: string;
  ardoise: string;
  muted: string;
  persienne: string;
  onPersienne: string;
  safran: string;
  safranDeep: string;
  onSafran: string;
  ocre: string;
  bleu: string;
  brique: string;
  tag: string;
  goodBg: string;
  badBg: string;
  warnBg: string;
  warnInk: string;
  infoBg: string;
  onBleu: string;
  onDanger: string;
  ring: string;
  scrim: string;
  toastAct: string;
  toastOk: string;
  toastOkInk: string;
  toastErr: string;
  toastBg: string;
  toastInk: string;
  toastLine: string;
  ph1: string;
  hatch: string;
  hatchDark: string;
  shadow: string;

  // --- Rétro-compatibilité pour les composants existants non encore migrés ---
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
  // Tokens V2
  crepi: '#E8EBE6',
  papier: '#F7F8F4',
  trait: '#C9CFC6',
  ardoise: '#1D2B2A',
  muted: '#51605D',
  persienne: '#1F4D3F',
  onPersienne: '#FFFFFF',
  safran: '#F0B429',
  safranDeep: '#D99A00',
  onSafran: '#1D2B2A',
  ocre: '#8A5A00',
  bleu: '#3B5BA5',
  brique: '#B4432C',
  tag: '#CDD3CB',
  goodBg: '#DCE8E0',
  badBg: '#F3DFD9',
  warnBg: '#FBEFC9',
  warnInk: '#5A3E00',
  infoBg: '#E2E8F6',
  onBleu: '#FFFFFF',
  onDanger: '#FFFFFF',
  ring: 'rgba(31,77,63,0.28)',
  scrim: 'rgba(29,43,42,0.45)',
  toastAct: '#FFD15A',
  toastOk: '#5DB992',
  toastOkInk: '#0E1514',
  toastErr: '#EE8C76',
  toastBg: '#1D2B2A',
  toastInk: '#E8EBE6',
  toastLine: 'transparent',
  ph1: '#D3DBD2',
  hatch: 'rgba(247,248,244,0.4)',
  hatchDark: 'rgba(29,43,42,0.13)',
  shadow: 'rgba(29,43,42,0.22)',

  // Compatibilité
  bg: '#E8EBE6',
  surface: '#F7F8F4',
  surface2: '#DCE8E0',
  ink: '#1D2B2A',
  inkMuted: '#51605D',
  line: '#C9CFC6',
  accent: '#1F4D3F',
  accentStrong: '#143A2F',
  accentSoft: '#DCE8E0',
  good: '#1F4D3F',
  goodSoft: '#DCE8E0',
  warn: '#8A5A00',
  warnSoft: '#FBEFC9',
  critical: '#B4432C',
  criticalSoft: '#F3DFD9',
  accentDeep: '#3B5BA5',
  accentDeepSoft: '#E2E8F6',
  white: '#FFFFFF',
};

export const darkColors: ColorTokens = {
  // Tokens V2
  crepi: '#121917',
  papier: '#1B2523',
  trait: '#2D3A37',
  ardoise: '#E9EEE9',
  muted: '#9DAAA6',
  persienne: '#5DB992',
  onPersienne: '#0E1514',
  safran: '#F0B429',
  safranDeep: '#D99A00',
  onSafran: '#1D2B2A',
  ocre: '#E6B35C',
  bleu: '#8FA9EE',
  brique: '#EE8C76',
  tag: '#2D3A37',
  goodBg: '#1F3A31',
  badBg: '#3E2621',
  warnBg: '#3A3018',
  warnInk: '#F4E2AE',
  infoBg: '#1D2742',
  onBleu: '#0E1730',
  onDanger: '#1B0F0C',
  ring: 'rgba(93,185,146,0.35)',
  scrim: 'rgba(0,0,0,0.6)',
  toastAct: '#F0B429',
  toastOk: '#5DB992',
  toastOkInk: '#0E1514',
  toastErr: '#EE8C76',
  toastBg: '#26332F',
  toastInk: '#E9EEE9',
  toastLine: '#3A4A46',
  ph1: '#26332F',
  hatch: 'rgba(233,238,233,0.08)',
  hatchDark: 'rgba(233,238,233,0.08)',
  shadow: 'rgba(0,0,0,0.5)',

  // Compatibilité
  bg: '#121917',
  surface: '#1B2523',
  surface2: '#1F3A31',
  ink: '#E9EEE9',
  inkMuted: '#9DAAA6',
  line: '#2D3A37',
  accent: '#5DB992',
  accentStrong: '#7DD3FC',
  accentSoft: '#1F3A31',
  good: '#5DB992',
  goodSoft: '#1F3A31',
  warn: '#E6B35C',
  warnSoft: '#3A3018',
  critical: '#EE8C76',
  criticalSoft: '#3E2621',
  accentDeep: '#8FA9EE',
  accentDeepSoft: '#1D2742',
  white: '#FFFFFF',
};

/**
 * Signature "Arc de porte" : 3 coins structurés et 1 coin en haut à droite arrondi
 * Calibré et validé sur écran mobile natif.
 */
export const doorArc = {
  button: {
    lg: {
      borderTopLeftRadius: 8,
      borderTopRightRadius: 26,
      borderBottomRightRadius: 8,
      borderBottomLeftRadius: 8,
    },
    md: {
      borderTopLeftRadius: 8,
      borderTopRightRadius: 22,
      borderBottomRightRadius: 8,
      borderBottomLeftRadius: 8,
    },
    sm: {
      borderTopLeftRadius: 6,
      borderTopRightRadius: 18,
      borderBottomRightRadius: 6,
      borderBottomLeftRadius: 6,
    },
  },
  card: {
    borderTopLeftRadius: 10,
    borderTopRightRadius: 28,
    borderBottomRightRadius: 10,
    borderBottomLeftRadius: 10,
  },
  banner: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 28,
    borderBottomRightRadius: 12,
    borderBottomLeftRadius: 12,
  },
  dialog: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 36,
    borderBottomRightRadius: 24,
    borderBottomLeftRadius: 24,
  },
} as const;

/**
 * Rayons standards
 */
export const radius = {
  sm: 8,
  field: 10,
  md: 10,
  lg: 12,
  list: 16,
  pill: 999,
  circle: 999,
  navBar: 28,
  sheet: 28,
} as const;

/**
 * Échelle typographique affinée pour mobile
 */
export const fontSize = {
  screenTitle: 28,
  screenTitleSm: 22,
  price: 30,
  priceSm: 19,
  sectionTitle: 16,
  body: 14,
  btnLg: 14,
  btnMd: 13,
  btnSm: 12,
  label: 12,
  info: 12,
  caption: 11,
} as const;

/**
 * Polices
 */
export const fonts = {
  display: 'Josefin Sans, system-ui, sans-serif',
  displaySemi: 'Josefin Sans, system-ui, sans-serif',
  body: 'Hanken Grotesk, system-ui, sans-serif',
  bodyMedium: 'Hanken Grotesk, system-ui, sans-serif',
  bodySemi: 'Hanken Grotesk, system-ui, sans-serif',
  bodyBold: 'Hanken Grotesk, system-ui, sans-serif',

  // Rétro-compatibilité temporaire
  displayExtraBold: 'Josefin Sans, system-ui, sans-serif',
  semibold: 'Hanken Grotesk, system-ui, sans-serif',
  medium: 'Hanken Grotesk, system-ui, sans-serif',
  regular: 'Hanken Grotesk, system-ui, sans-serif',
  mono: 'monospace',
  monoSemibold: 'monospace',
} as const;

/**
 * Échelle d'espacement standard
 */
export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 20,
  xl: 32,
  xxl: 40,
  touchMin: 44,
} as const;
