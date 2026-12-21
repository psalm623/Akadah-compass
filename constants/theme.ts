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
};

export const lightColors: ThemeColors = {
  primary: palette.indigo,
  onPrimary: palette.white,
  accent: palette.coral,
  accentText: palette.coralDark,
  background: palette.mist,
  surface: palette.white,
  surfaceAlt: palette.indigoSoft,
  text: palette.navy,
  textMuted: '#4A4E7A',
  border: '#C9CCF0',
  success: palette.success,
  warning: palette.warning,
  danger: palette.danger,
  skeleton: '#DFE2F7',
};

export const darkColors: ThemeColors = {
  primary: '#7B7FFF', // lighter indigo for contrast on navy
  onPrimary: palette.navy,
  accent: palette.coral,
  accentText: '#FF8F75',
  background: palette.navy,
  surface: palette.navyLight,
  surfaceAlt: '#2C3070',
  text: '#F2F3FF',
  textMuted: '#B4B8E6',
  border: '#33377A',
  success: '#4CC38A',
  warning: '#F2B544',
  danger: '#FF7A7A',
  skeleton: '#2A2E66',
};

export const fonts = {
  regular: 'Outfit_400Regular',
  medium: 'Outfit_500Medium',
  semibold: 'Outfit_600SemiBold',
  bold: 'Outfit_700Bold',
};

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32 };
export const radius = { sm: 8, md: 14, lg: 22, pill: 999 };
export const MIN_TOUCH = 44;
