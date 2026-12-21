export const palette = {
  indigo: '#3B3FD8',
  indigoDark: '#2A2DA8',
  indigoSoft: '#DADDFF',
  coral: '#FF6B4A',
  coralDark: '#C8401F', // coral text on light backgrounds (meets 4.5:1)
  navy: '#14163A',
  navyLight: '#1F2252',
  mist: '#EEF0FF',
  white: '#FFFFFF',
  success: '#127A4B',
  warning: '#9A5B00',
  danger: '#C62828',
};

export type ThemeColors = {
  primary: string;
  onPrimary: string;
  accent: string;
  accentText: string;
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  border: string;
  success: string;
  warning: string;
  danger: string;
  skeleton: string;
  /** Soft lavender for ghost buttons, tags, tracks. */
  soft: string;
  /** Coral used as a button fill (slightly deeper than accent so white text stays legible). */
  cta: string;
  /** Text on the indigo header. */
  onHeaderMuted: string;
  /** Hero gradient (top-left → bottom-right). */
  hero: readonly [string, string, ...string[]];
  /** Warm accent gradient for primary calls to action. */
  warm: readonly [string, string, ...string[]];
  shadow: string;
  glass: string;
};

export const lightColors: ThemeColors = {
  primary: palette.indigo,
  onPrimary: palette.white,
  accent: palette.coral,
  accentText: palette.coralDark,
  background: '#EEF0FF',
  surface: palette.white,
  surfaceAlt: '#E3E5FF',
  text: palette.navy,
  textMuted: '#5A5D85',
  border: '#C9CCF0',
  success: palette.success,
  warning: palette.warning,
  danger: palette.danger,
  skeleton: '#DFE2F7',
  soft: '#E3E5FF',
  cta: '#F25A38',
  onHeaderMuted: '#D6D8FF',
  hero: ['#3B3FD8', '#5B3FE0', '#7A4BE8'],
  warm: ['#FF6B4A', '#FF8A4C'],
  shadow: '#3B3FD8',
  glass: 'rgba(255,255,255,0.16)',
};

export const darkColors: ThemeColors = {
  primary: '#8A8DFF', // lighter indigo for contrast on navy
  onPrimary: palette.navy,
  accent: palette.coral,
  accentText: '#FF8F75',
  background: '#0F1030',
  surface: '#1B1D4A',
  surfaceAlt: '#262A66',
  text: '#F2F3FF',
  textMuted: '#A9ACD6',
  border: '#33377A',
  success: '#4CC38A',
  warning: '#F2B544',
  danger: '#FF7A7A',
  skeleton: '#2A2E66',
  soft: '#262A66',
  cta: '#F25A38',
  onHeaderMuted: '#C9CBFF',
  hero: ['#2A2DA8', '#3B2FB0', '#4A2C9E'],
  warm: ['#FF6B4A', '#FF8A4C'],
  shadow: '#000000',
  glass: 'rgba(255,255,255,0.10)',
};

export const fonts = {
  regular: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
  semibold: 'Outfit_600SemiBold',
  bold: 'Outfit_700Bold',
  black: 'Outfit_800ExtraBold',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const radius = { sm: 10, md: 16, lg: 24, xl: 32, pill: 999 };

/** Soft, coloured elevation used by cards. */
export const elevation = (color: string, level: 1 | 2 = 1) => ({
  shadowColor: color,
  shadowOpacity: level === 1 ? 0.08 : 0.18,
  shadowRadius: level === 1 ? 14 : 24,
  shadowOffset: { width: 0, height: level === 1 ? 6 : 12 },
  elevation: level === 1 ? 3 : 8,
});
export const MIN_TOUCH = 44;
