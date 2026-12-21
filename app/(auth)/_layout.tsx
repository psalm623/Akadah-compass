import { Stack } from 'expo-router';
import { fonts } from '@/constants/theme';

export default function AuthLayout() {
  return (
    <Stack screenOptions={{ headerTitleStyle: { fontFamily: fonts.semibold }, headerShadowVisible: false, headerBackTitle: 'Back' }}>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="sign-up" options={{ title: 'Create account' }} />
      <Stack.Screen name="log-in" options={{ title: 'Log in' }} />
      <Stack.Screen name="phone" options={{ title: 'Log in with phone' }} />
      <Stack.Screen name="forgot-password" options={{ title: 'Reset password' }} />
    </Stack>
  );
}
