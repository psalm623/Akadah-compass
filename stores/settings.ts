import AsyncStorage from '@react-native-async-storage/async-storage';
import { Appearance } from 'react-native';
import { create } from 'zustand';

export type ThemePreference = 'system' | 'light' | 'dark';
const KEY = 'compass.theme';

/** Apply the override natively so status bar, system dialogs and useColorScheme() all follow it. */
function apply(pref: ThemePreference) {
  Appearance.setColorScheme(pref === 'system' ? 'unspecified' : pref);
}

interface SettingsState {
  theme: ThemePreference;
  loadSettings: () => Promise<void>;
  setTheme: (t: ThemePreference) => Promise<void>;
}

export const useSettings = create<SettingsState>((set) => ({
  theme: 'system',
  loadSettings: async () => {
    const saved = (await AsyncStorage.getItem(KEY)) as ThemePreference | null;
    const theme = saved === 'light' || saved === 'dark' ? saved : 'system';
    apply(theme);
    set({ theme });
  },
  setTheme: async (theme) => {
    apply(theme);
    set({ theme });
    await AsyncStorage.setItem(KEY, theme);
  },
}));
