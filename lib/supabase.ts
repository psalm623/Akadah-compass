import 'react-native-url-polyfill/auto';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState, Platform } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const anonKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  throw new Error(
    'Missing EXPO_PUBLIC_SUPABASE_URL or EXPO_PUBLIC_SUPABASE_ANON_KEY. Copy .env.example to .env and fill them in.'
  );
}

/** All app tables live in the "compass" schema (exposed in Supabase API settings). */
export const supabase = createClient(url, anonKey, {
  db: { schema: 'compass' },
  auth: {
    storage: Platform.OS === 'web' && typeof window === 'undefined' ? undefined : AsyncStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

// Refresh tokens only while the app is in the foreground.
if (Platform.OS !== 'web') {
  AppState.addEventListener('change', (state) => {
    if (state === 'active') supabase.auth.startAutoRefresh();
    else supabase.auth.stopAutoRefresh();
  });
}

/** Turn Supabase / network errors into text a student can understand. */
export function friendlyError(err: unknown): string {
  const msg = (err as { message?: string })?.message ?? String(err ?? '');
  const m = msg.toLowerCase();
  if (m.includes('network') || m.includes('fetch')) return 'No internet connection. Check your data and try again.';
  if (m.includes('invalid login')) return 'Email or password is incorrect.';
  if (m.includes('already registered')) return 'An account with this email already exists. Try logging in.';
  if (m.includes('email not confirmed')) return 'Please confirm your email first — check your inbox.';
  if (m.includes('rate limit')) return 'Too many attempts. Please wait a minute and try again.';
  if (m.includes('password')) return 'Password must be at least 8 characters.';
  if (m.includes('token') && m.includes('expired')) return 'That code has expired. Request a new one.';
  return msg || 'Something went wrong. Please try again.';
}
