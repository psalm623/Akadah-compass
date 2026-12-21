import { router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { AppText, Banner, Button, Chip, Input, Row, Screen, Select } from '@/components/ui';
import { CLASS_LEVELS, NIGERIAN_STATES } from '@/constants/data';
import { friendlyError } from '@/lib/supabase';
import { useAuth } from '@/stores/auth';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignUp() {
  const signUp = useAuth((s) => s.signUp);
  const [form, setForm] = useState({ fullName: '', email: '', password: '', role: 'student' as 'student' | 'parent', classLevel: '', state: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);
  const set = (k: keyof typeof form) => (v: string) => setForm((f) => ({ ...f, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    if (form.fullName.trim().split(/\s+/).length < 2) e.fullName = 'Enter your first and last name.';
    if (!EMAIL_RE.test(form.email.trim())) e.email = 'Enter a valid email, e.g. ada@gmail.com';
    if (form.password.length < 8) e.password = 'Use at least 8 characters.';
    if (form.role === 'student' && !form.classLevel) e.classLevel = 'Pick your class.';
    if (!form.state) e.state = 'Pick your state.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = async () => {
    setServerError(null);
    if (!validate()) return;
    setLoading(true);
    try {
      const { needsConfirmation } = await signUp(form);
      if (needsConfirmation) {
        Alert.alert('Check your email', `We sent a confirmation link to ${form.email.trim()}. Tap it, then log in.`);
        router.replace('/log-in');
      }
    } catch (e) {
      setServerError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen edges={[]}>
      <AppText variant="heading">I am a…</AppText>
      <Row>
        <Chip label="🎒 Student" selected={form.role === 'student'} onPress={() => set('role')('student')} />
        <Chip label="👪 Parent" selected={form.role === 'parent'} onPress={() => set('role')('parent')} />
      </Row>
      {serverError && <Banner kind="error">{serverError}</Banner>}
      <Input label="Full name" value={form.fullName} onChangeText={set('fullName')} autoComplete="name" textContentType="name" error={errors.fullName} />
      <Input label="Email" value={form.email} onChangeText={set('email')} keyboardType="email-address" autoCorrect={false} spellCheck={false} autoCapitalize="none" autoComplete="email" error={errors.email} />
      <Input label="Password" value={form.password} onChangeText={set('password')} secureTextEntry autoComplete="new-password" error={errors.password} hint="At least 8 characters" />
      {form.role === 'student' && (
        <Select label="Class" value={form.classLevel} options={CLASS_LEVELS} onChange={set('classLevel')} error={errors.classLevel} />
      )}
      <Select label="State" value={form.state} options={NIGERIAN_STATES} onChange={set('state')} error={errors.state} />
      <Button title="Create account" onPress={submit} loading={loading} />
      <Button title="Already have an account? Log in" kind="ghost" onPress={() => router.replace('/log-in')} />
    </Screen>
  );
}
