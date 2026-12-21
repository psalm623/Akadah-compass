import type { ExpoConfig } from 'expo/config';

// APP_VARIANT is set per EAS build profile (see eas.json) so dev/preview/prod can be installed side by side.
const variant = process.env.APP_VARIANT ?? 'production';
const suffix = variant === 'production' ? '' : `.${variant}`;
const nameSuffix = variant === 'production' ? '' : ` (${variant})`;

const config: ExpoConfig = {
  name: `Akadah Compass${nameSuffix}`,
  slug: 'akadah-compass',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/images/icon.png',
  scheme: 'akadahcompass',
  userInterfaceStyle: 'automatic',
  ios: {
    bundleIdentifier: `ng.akadah.compass${suffix}`,
    supportsTablet: false,
    infoPlist: { ITSAppUsesNonExemptEncryption: false },
  },
  android: {
    package: `ng.akadah.compass${suffix}`,
    versionCode: 1,
    adaptiveIcon: {
      backgroundColor: '#3B3FD8',
      foregroundImage: './assets/images/android-icon-foreground.png',
      backgroundImage: './assets/images/android-icon-background.png',
      monochromeImage: './assets/images/android-icon-monochrome.png',
    },
    permissions: ['POST_NOTIFICATIONS', 'SCHEDULE_EXACT_ALARM'],
    blockedPermissions: ['android.permission.RECORD_AUDIO', 'android.permission.READ_EXTERNAL_STORAGE', 'android.permission.WRITE_EXTERNAL_STORAGE'],
    predictiveBackGestureEnabled: false,
  },
  web: { output: 'static', favicon: './assets/images/favicon.png' },
  plugins: [
    'expo-router',
    'expo-secure-store',
    'expo-sharing',
    '@react-native-community/datetimepicker',
    ['expo-notifications', { color: '#3B3FD8' }],
    ['expo-splash-screen', {
      image: './assets/images/splash-icon.png',
      imageWidth: 160,
      backgroundColor: '#3B3FD8',
      dark: { image: './assets/images/splash-icon.png', backgroundColor: '#14163A' },
    }],
  ],
  experiments: { typedRoutes: true, reactCompiler: true },
  extra: {
    eas: { projectId: process.env.EAS_PROJECT_ID },
  },
};

export default config;
