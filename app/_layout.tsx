import { Outfit_400Regular, Outfit_500Medium, Outfit_600SemiBold, Outfit_700Bold, useFonts } from '@expo-google-fonts/outfit';
import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { PaystackProvider } from 'react-native-paystack-webview';
import { fonts } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/stores/auth';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded] = useFonts({ Outfit_400Regular, Outfit_500Medium, Outfit_600SemiBold, Outfit_700Bold });
  const { initialized, session, init } = useAuth();
  const { colors, dark } = useTheme();

  useEffect(() => { init(); }, [init]);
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
          </Stack.Protected>
        </Stack>
      </ThemeProvider>
    </PaystackProvider>
  );
}
