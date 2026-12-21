import { useState } from 'react';
import { AppText, Banner, Button, Input, Screen } from '@/components/ui';
import { friendlyError } from '@/lib/supabase';
import { useAuth } from '@/stores/auth';

/** Normalise Nigerian numbers: 0803… / 803… / +234803… → +234803… */
function toE164(raw: string) {
  const d = raw.replace(/\D/g, '');
  if (d.startsWith('234')) return `+${d}`;
  if (d.startsWith('0')) return `+234${d.slice(1)}`;
  return `+234${d}`;
}

export default function PhoneLogin() {
  const { sendPhoneOtp, verifyPhoneOtp } = useAuth();
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const run = async (fn: () => Promise<void>) => {
    setError(null);
    setLoading(true);
    try { await fn(); } catch (e) { setError(friendlyError(e)); } finally { setLoading(false); }
  };

  const e164 = toE164(phone);
  const validPhone = /^\+234[789][01]\d{8}$/.test(e164);

  return (
    <Screen edges={[]}>
      <AppText muted>We'll text you a 6-digit code. New numbers get an account automatically — you can add your name and class in Profile.</AppText>
      {error && <Banner kind="error">{error}</Banner>}
      <Input label="Phone number" value={phone} onChangeText={setPhone} keyboardType="phone-pad" placeholder="0803 123 4567"
        autoComplete="tel" editable={!sent} error={phone && !validPhone ? 'Enter a valid Nigerian mobile number.' : null} />
      {sent && (
        <Input label="6-digit code" value={code} onChangeText={setCode} keyboardType="number-pad" maxLength={6} autoComplete="sms-otp" textContentType="oneTimeCode" />
      )}
      {!sent ? (
        <Button title="Send code" disabled={!validPhone} loading={loading} onPress={() => run(async () => { await sendPhoneOtp(e164); setSent(true); })} />
      ) : (
        <>
          <Button title="Verify & log in" disabled={code.length !== 6} loading={loading} onPress={() => run(() => verifyPhoneOtp(e164, code))} />
          <Button title="Change number" kind="ghost" onPress={() => { setSent(false); setCode(''); }} />
        </>
      )}
    </Screen>
  );
}
