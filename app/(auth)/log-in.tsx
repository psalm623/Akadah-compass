import { router } from 'expo-router';
import { useState } from 'react';
import { Banner, Button, Input, Screen } from '@/components/ui';
import { friendlyError } from '@/lib/supabase';
import { useAuth } from '@/stores/auth';

export default function LogIn() {
  const signIn = useAuth((s) => s.signIn);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!email.trim() || !password) return setError('Enter your email and password.');
    setError(null);
    setLoading(true);
    try {
      await signIn(email, password); // the root layout redirects once the session exists
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen edges={[]}>
      {error && <Banner kind="error">{error}</Banner>}
      <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCorrect={false} spellCheck={false} autoCapitalize="none" autoComplete="email" />
      <Input label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="current-password" onSubmitEditing={submit} />
      <Button title="Log in" onPress={submit} loading={loading} />
      <Button title="Forgot password?" kind="ghost" onPress={() => router.push('/forgot-password')} />
      <Button title="📱 Log in with phone number" kind="outline" onPress={() => router.push('/phone')} />
      <Button title="New here? Create an account" kind="ghost" onPress={() => router.replace('/sign-up')} />
    </Screen>
  );
}
