import { router } from 'expo-router';
import { useState } from 'react';
import { AppText, Banner, Button, Input, Screen } from '@/components/ui';
import { friendlyError, supabase } from '@/lib/supabase';

export default function LinkChild() {
  const [value, setValue] = useState('');
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const submit = async () => {
    if (!value.trim()) return setMsg({ kind: 'error', text: 'Enter your child\'s link code or email.' });
    setBusy(true); setMsg(null);
    try {
      const { data, error } = await supabase.rpc('link_child', { identifier: value.trim() });
      if (error) throw error;
      setMsg(data === 'active'
        ? { kind: 'success', text: 'Linked! You can now see your child\'s progress.' }
        : { kind: 'success', text: 'Request sent. Your child needs to approve it in their Profile tab.' });
      if (data === 'active') setTimeout(() => router.back(), 1200);
    } catch (e) { setMsg({ kind: 'error', text: friendlyError(e) }); } finally { setBusy(false); }
  };

  return (
    <Screen edges={[]}>
      <AppText muted>The fastest way is the 6-character code in your child's Profile tab. Linking by email sends them a request to approve.</AppText>
      {msg && <Banner kind={msg.kind}>{msg.text}</Banner>}
      <Input label="Link code or email" value={value} onChangeText={setValue} autoCapitalize="none" autoCorrect={false} placeholder="e.g. 7F3K9Q or ada@gmail.com" />
      <Button title="Link child" onPress={submit} loading={busy} />
    </Screen>
  );
}
