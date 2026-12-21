import DateTimePicker from '@react-native-community/datetimepicker';
import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Platform } from 'react-native';
import { AppText, Banner, Button, Card, ErrorState, Input, Screen, SkeletonList } from '@/components/ui';
import { useQuery, unwrap } from '@/hooks/useQuery';
import { usePlan } from '@/hooks/usePlan';
import { friendlyError, supabase } from '@/lib/supabase';
import type { Mentor } from '@/types';

export default function MentorProfile() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { isParentPlus } = usePlan();
  const { data: m, loading, error, reload } = useQuery(async () =>
    unwrap<Mentor>(await supabase.from('mentors').select('*').eq('id', id).single()), [id]);
  const myBookings = useQuery(async () =>
    unwrap<any[]>(await supabase.from('mentor_bookings').select('*').eq('mentor_id', id).order('scheduled_at', { ascending: false })), [id]);

  const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1); tomorrow.setHours(16, 0, 0, 0);
  const [when, setWhen] = useState(tomorrow);
  const [picker, setPicker] = useState<'date' | 'time' | null>(null);
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  if (loading) return <Screen edges={[]}><SkeletonList count={2} /></Screen>;
  if (error || !m) return <Screen edges={[]}><ErrorState message={error ?? 'Not found'} onRetry={reload} /></Screen>;

  const book = async () => {
    setBusy(true); setMsg(null);
    try {
      const { data, error } = await supabase.rpc('request_booking', { p_mentor: m.id, p_at: when.toISOString(), p_note: note || null });
      if (error) throw error;
      setMsg({ kind: 'success', text: data.is_free
        ? 'Request sent — this session is free with Parent Plus! The mentor will confirm.'
        : `Request sent! The mentor will confirm, then you'll pay ₦${data.amount.toLocaleString()}.` });
      myBookings.reload();
    } catch (e) { setMsg({ kind: 'error', text: friendlyError(e) }); } finally { setBusy(false); }
  };

  return (
    <Screen edges={[]}>
      <Stack.Screen options={{ title: m.name }} />
      <AppText variant="title">{m.name}</AppText>
      <AppText variant="subheading">{m.profession} · {m.years_experience} yrs</AppText>
      <AppText>{m.bio}</AppText>
      <Card>
        <AppText variant="subheading">Request a session</AppText>
        <AppText muted>₦{m.rate.toLocaleString()} per session{isParentPlus ? ' · your first one is free' : ''}</AppText>
        <Button title={`📅 ${when.toDateString()}`} kind="outline" onPress={() => setPicker('date')} />
        <Button title={`🕓 ${when.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`} kind="outline" onPress={() => setPicker('time')} />
        {picker && (
          <DateTimePicker value={when} mode={picker} minimumDate={new Date()}
            display={Platform.OS === 'ios' ? 'spinner' : 'default'}
            onChange={(e, d) => { setPicker(Platform.OS === 'ios' ? picker : null); if (d && e.type !== 'dismissed') setWhen(d); }} />
        )}
        {Platform.OS === 'ios' && picker && <Button title="Done" kind="ghost" onPress={() => setPicker(null)} />}
        <Input label="What do you want to ask? (optional)" value={note} onChangeText={setNote} multiline maxLength={500} />
        {msg && <Banner kind={msg.kind}>{msg.text}</Banner>}
        <Button title="Send request" onPress={book} loading={busy} />
      </Card>
      {(myBookings.data ?? []).map((b) => (
        <Card key={b.id}>
          <AppText variant="label">{new Date(b.scheduled_at).toLocaleString()} · {b.status}</AppText>
          <AppText variant="caption" muted>{b.is_free ? 'Free (Parent Plus)' : `₦${b.amount.toLocaleString()}`}</AppText>
        </Card>
      ))}
    </Screen>
  );
}
