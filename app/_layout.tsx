import { Outfit_400Regular, Outfit_500Medium, Outfit_600SemiBold, Outfit_700Bold, Outfit_800ExtraBold, useFonts } from '@expo-google-fonts/outfit';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { PaystackProvider } from 'react-native-paystack-webview';
import { fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/stores/auth';
import { useSettings } from '@/stores/settings';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Outfit_400Regular, Outfit_500Medium, Outfit_600SemiBold, Outfit_700Bold, Outfit_800ExtraBold });
  const { initialized, session, init } = useAuth();
  const isAdmin = useAuth((s) => s.profile?.role === 'admin');
  const { colors, dark } = useTheme();

  const loadSettings = useSettings((s) => s.loadSettings);
  useEffect(() => { loadSettings().finally(init); }, [init, loadSettings]);
  useEffect(() => { if (fontsLoaded && initialized) SplashScreen.hideAsync(); }, [fontsLoaded, initialized]);
  if (!fontsLoaded || !initialized) return null;

  const base = dark ? DarkTheme : DefaultTheme;
  const navTheme = { ...base, colors: { ...base.colors, primary: colors.primary, background: colors.background, card: colors.surface, text: colors.text, border: colors.border } };
  const loggedIn = !!session;

  return (
    <PaystackProvider publicKey={process.env.EXPO_PUBLIC_PAYSTACK_PUBLIC_KEY ?? ''} currency="NGN" defaultChannels={['card', 'bank', 'ussd', 'bank_transfer']}>
      <ThemeProvider value={navTheme}>
        <StatusBar style={dark ? 'light' : 'dark'} />
        <Stack screenOptions={{ headerTitleStyle: { fontFamily: fonts.semibold }, headerBackTitle: 'Back', headerShadowVisible: false }}>
          <Stack.Protected guard={!loggedIn}>
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />
          </Stack.Protected>
          <Stack.Protected guard={loggedIn}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="quiz/index" options={{ title: 'Career quiz' }} />
            <Stack.Screen name="quiz/results" options={{ title: 'Your results' }} />
            <Stack.Screen name="quiz/history" options={{ title: 'Past attempts' }} />
            <Stack.Screen name="career/[slug]" options={{ title: 'Career' }} />
            <Stack.Screen name="mentor/[id]" options={{ title: 'Mentor' }} />
            <Stack.Screen name="child/[id]" options={{ title: 'Child progress' }} />
            <Stack.Screen name="calendar" options={{ title: 'Admission calendar' }} />
            <Stack.Screen name="plans" options={{ title: 'Plans', presentation: 'modal' }} />
            <Stack.Screen name="counsellor" options={{ title: 'AI Counsellor' }} />
            <Stack.Screen name="report" options={{ title: 'My report' }} />
            <Stack.Screen name="link-child" options={{ title: 'Link your child' }} />
            <Stack.Screen name="delete-account" options={{ title: 'Delete account' }} />
            <Stack.Protected guard={isAdmin}>
              <Stack.Screen name="admin/users" options={{ title: 'Users' }} />
              <Stack.Screen name="admin/user/[id]" options={{ title: 'User' }} />
              <Stack.Screen name="admin/cutoffs" options={{ title: 'Cut-off marks' }} />
              <Stack.Screen name="admin/[entity]/index" options={{ title: 'Manage' }} />
              <Stack.Screen name="admin/[entity]/[id]" options={{ title: 'Edit' }} />
            </Stack.Protected>
          </Stack.Protected>
        </Stack>
      </ThemeProvider>
    </PaystackProvider>
  );
}
