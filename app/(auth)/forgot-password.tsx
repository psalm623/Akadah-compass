import { useState } from 'react';
import { AppText, Banner, Button, Input, Screen } from '@/components/ui';
import { friendlyError } from '@/lib/supabase';
import { useAuth } from '@/stores/auth';

export default function ForgotPassword() {
  const resetPassword = useAuth((s) => s.resetPassword);
  const [email, setEmail] = useState('');
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return setError('Enter a valid email address.');
    setError(null);
    setLoading(true);
    try { await resetPassword(email); setDone(true); } catch (e) { setError(friendlyError(e)); } finally { setLoading(false); }
  };

  return (
    <Screen edges={[]}>
      <AppText muted>Enter the email you signed up with and we'll send a link to set a new password.</AppText>
      {error && <Banner kind="error">{error}</Banner>}
      {done ? (
        <Banner kind="success">If an account exists for {email.trim()}, a reset link is on its way. Check your spam folder too.</Banner>
      ) : (
        <>
          <Input label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoCorrect={false} spellCheck={false} autoCapitalize="none" />
          <Button title="Send reset link" onPress={submit} loading={loading} />
        </>
      )}
    </Screen>
  );
}
