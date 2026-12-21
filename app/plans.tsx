import { router } from 'expo-router';
import { useState } from 'react';
import { Linking } from 'react-native';
import { usePaystack } from 'react-native-paystack-webview';
import { AppText, Badge, Banner, Button, Card, Input, Row, Screen } from '@/components/ui';
import { palette } from '@/constants/theme';
import { PLANS } from '@/constants/data';
import { usePlan } from '@/hooks/usePlan';
import { useTheme } from '@/hooks/useTheme';
import { friendlyError, supabase } from '@/lib/supabase';
import { useAuth } from '@/stores/auth';

const SALES_EMAIL = 'schools@akadahcompass.example'; // TODO: replace with your real sales inbox

export default function Plans() {
  const { colors } = useTheme();
  const { popup } = usePaystack();
  const { session, profile } = useAuth();
  const { plan: current, refresh } = usePlan();
  const [busy, setBusy] = useState<string | null>(null);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error' | 'info'; text: string } | null>(null);
  const [school, setSchool] = useState({ name: '', contact: '', students: '' });

  const verify = async (reference: string) => {
    setMsg({ kind: 'info', text: 'Confirming your payment…' });
    // The secret key never touches the app: verification happens in the Edge Function.
    const { data, error } = await supabase.functions.invoke('verify-payment', { body: { reference } });
    if (error || data?.error) {
      setMsg({ kind: 'error', text: 'We could not confirm the payment yet. If you were charged, it will update automatically within a few minutes.' });
      return;
    }
    await refresh();
    setMsg({ kind: 'success', text: '🎉 Payment confirmed! Premium features are unlocked.' });
  };

  const pay = (optionId: string, amount: number) => {
    const email = session?.user.email;
    if (!email) {
      setMsg({ kind: 'error', text: 'Add an email to your account to pay with Paystack (phone-only accounts need an email for receipts).' });
      return;
    }
    setBusy(optionId);
    const reference = `AKC-${session!.user.id.slice(0, 8)}-${Date.now()}`;
    popup.checkout({
      email,
      amount, // naira — the library converts to kobo
      reference,
      metadata: {
        user_id: session!.user.id,
        plan_option: optionId,
        custom_fields: [{ display_name: 'Plan', variable_name: 'plan', value: optionId }],
      } as any,
      onSuccess: async () => { await verify(reference); setBusy(null); },
      onCancel: () => { setBusy(null); setMsg({ kind: 'info', text: 'Payment cancelled. You have not been charged.' }); },
      onError: (e: unknown) => { setBusy(null); setMsg({ kind: 'error', text: friendlyError(e) }); },
    });
  };

  const requestDemo = () => {
    if (!school.name.trim() || !school.contact.trim()) return setMsg({ kind: 'error', text: 'Enter the school name and a contact email or phone.' });
    const body = encodeURIComponent(`School: ${school.name}\nContact: ${school.contact}\nStudents: ${school.students}\nRequested by: ${profile?.full_name ?? ''}`);
    Linking.openURL(`mailto:${SALES_EMAIL}?subject=${encodeURIComponent('Akadah Compass school demo')}&body=${body}`)
      .catch(() => setMsg({ kind: 'error', text: `Email us at ${SALES_EMAIL}` }));
  };

  return (
    <Screen edges={['bottom']}>
      {msg && <Banner kind={msg.kind === 'info' ? 'info' : msg.kind}>{msg.text}</Banner>}
      {PLANS.map((p, idx) => {
        const isCurrent = p.id === current;
        const hot = p.id === 'premium';
        return (
          <Card key={p.id} index={idx} style={hot ? { borderColor: palette.coral, borderWidth: 2 } : isCurrent ? { borderColor: colors.primary, borderWidth: 2 } : undefined}>
            <Row style={{ justifyContent: 'space-between' }}>
              <AppText variant="heading">{p.name}</AppText>
              {isCurrent ? <Badge label="✓ Current" /> : hot ? <Badge label="Most popular" tone="solid" /> : null}
            </Row>
            <AppText variant="title" color={colors.primary}>{p.price}</AppText>
            {p.features.map((f) => (
              <Row key={f} gap={10} style={{ alignItems: 'flex-start' }}>
                <AppText color={palette.coral} style={{ fontFamily: 'Outfit_800ExtraBold' }}>✓</AppText>
                <AppText style={{ flex: 1 }}>{f}</AppText>
              </Row>
            ))}
            {p.options?.map((o) => (
              <Button key={o.id} title={`Pay ${o.label}`} kind={o.id === 'premium_oneoff' ? 'accent' : 'ghost'}
                loading={busy === o.id} disabled={!!busy} onPress={() => pay(o.id, o.amount)} />
            ))}
            {p.id === 'school' && (
              <>
                <Input label="School name" value={school.name} onChangeText={(name) => setSchool((s) => ({ ...s, name }))} />
                <Input label="Contact email or phone" value={school.contact} onChangeText={(contact) => setSchool((s) => ({ ...s, contact }))} />
                <Input label="Number of students (approx.)" value={school.students} keyboardType="number-pad"
                  onChangeText={(students) => setSchool((s) => ({ ...s, students }))} />
                 <Button title="Request a demo" kind="primary" onPress={requestDemo} />
              </>
            )}
          </Card>
        );
      })}
      <AppText variant="caption" muted style={{ textAlign: 'center' }}>Payments are processed securely by Paystack. Monthly plans don't auto-renew; you'll be reminded to renew.</AppText>
      <Button title="Close" kind="ghost" onPress={() => router.back()} />
    </Screen>
  );
}
