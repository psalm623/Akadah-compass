import { useColorScheme } from 'react-native';
import { darkColors, lightColors } from '@/constants/theme';

export function useTheme() {
  const scheme = useColorScheme();
  const dark = scheme === 'dark';
  return { colors: dark ? darkColors : lightColors, dark };
}
