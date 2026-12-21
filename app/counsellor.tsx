import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { FlatList, KeyboardAvoidingView, Platform, TextInput, View } from 'react-native';
import { AppText, Banner, Button, ErrorState, OfflineBanner, SkeletonList } from '@/components/ui';
import { FREE_AI_QUESTIONS } from '@/constants/data';
import { fonts, radius, spacing } from '@/constants/theme';
import { usePlan } from '@/hooks/usePlan';
import { useQuery, unwrap } from '@/hooks/useQuery';
import { useTheme } from '@/hooks/useTheme';
import { friendlyError, supabase } from '@/lib/supabase';
import { useAuth } from '@/stores/auth';
import type { ChatMessage } from '@/types';

const STARTERS = ['What JAMB subjects do I need for Computer Science?', 'Is 230 a good JAMB score for Nursing?', 'What can I do with Economics?'];

export default function Counsellor() {
  const { colors } = useTheme();
  const { isPremium } = usePlan();
  const uid = useAuth((s) => s.session!.user.id);
  const { data, loading, error, reload, setData } = useQuery(async () =>
    unwrap<ChatMessage[]>(await supabase.from('chat_messages').select('*').eq('user_id', uid).order('created_at')), [uid]);
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [limit, setLimit] = useState(false);
  const list = useRef<FlatList>(null);

  const used = (data ?? []).filter((m) => m.role === 'user').length;
  const remaining = isPremium ? null : Math.max(0, FREE_AI_QUESTIONS - used);
  const blocked = limit || remaining === 0;

  const send = async (msg = text) => {
    const q = msg.trim();
    if (!q || sending) return;
    setErr(null); setSending(true); setText('');
    const temp: ChatMessage = { id: `tmp-${Date.now()}`, user_id: uid, role: 'user', content: q, created_at: new Date().toISOString() };
    setData([...(data ?? []), temp]);
    try {
      const { data: res, error } = await supabase.functions.invoke('ai-counsellor', { body: { message: q } });
      if (error) {
        const body = await (error as any).context?.json?.().catch(() => null);
        if (body?.error === 'limit_reached') { setLimit(true); setData(data ?? []); return; }
        throw new Error(body?.error ?? error.message);
      }
      setData([...(data ?? []), temp, { ...temp, id: `a-${Date.now()}`, role: 'assistant', content: res.reply }]);
    } catch (e) {
      setErr(friendlyError(e)); setText(q); setData(data ?? []);
    } finally { setSending(false); }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1, backgroundColor: colors.background }} behavior={Platform.OS === 'ios' ? 'padding' : undefined} keyboardVerticalOffset={90}>
      <OfflineBanner />
      {loading ? <View style={{ padding: spacing.md }}><SkeletonList count={3} height={60} /></View>
        : error ? <ErrorState message={error} onRetry={reload} /> : (
        <FlatList
          ref={list}
          data={data ?? []}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ padding: spacing.md, gap: spacing.sm }}
          onContentSizeChange={() => list.current?.scrollToEnd({ animated: true })}
          ListHeaderComponent={
            <View style={{ gap: spacing.sm, marginBottom: spacing.sm }}>
              <AppText muted>Ask anything about courses, JAMB, WAEC, universities or careers. Answers are guidance — always double-check official sources.</AppText>
              {!data?.length && STARTERS.map((s) => <Button key={s} title={s} kind="outline" onPress={() => send(s)} />)}
            </View>
          }
          renderItem={({ item }) => {
            const mine = item.role === 'user';
            return (
              <View style={{ alignSelf: mine ? 'flex-end' : 'flex-start', maxWidth: '85%', padding: spacing.md, borderRadius: radius.lg,
                backgroundColor: mine ? colors.primary : colors.surface, borderWidth: mine ? 0 : 1, borderColor: colors.border }}
                accessibilityLabel={`${mine ? 'You' : 'Counsellor'}: ${item.content}`}>
                <AppText color={mine ? colors.onPrimary : colors.text} selectable>{item.content}</AppText>
              </View>
            );
          }}
          ListFooterComponent={sending ? <AppText muted accessibilityLiveRegion="polite">Counsellor is typing…</AppText> : undefined}
        />
      )}
      <View style={{ padding: spacing.md, gap: spacing.sm, borderTopWidth: 1, borderColor: colors.border, backgroundColor: colors.surface }}>
        {err && <Banner kind="error">{err}</Banner>}
        {blocked ? (
          <>
            <AppText variant="label">You've used your {FREE_AI_QUESTIONS} free questions.</AppText>
            <Button title="Unlock Premium for unlimited chats" kind="accent" onPress={() => router.push('/plans')} />
          </>
        ) : (
          <>
            {remaining != null && <AppText variant="caption" muted>{remaining} free question{remaining === 1 ? '' : 's'} left</AppText>}
            <View style={{ flexDirection: 'row', gap: spacing.sm, alignItems: 'flex-end' }}>
              <TextInput value={text} onChangeText={setText} placeholder="Type your question…" placeholderTextColor={colors.textMuted}
                accessibilityLabel="Your question" multiline maxLength={1500}
                style={{ flex: 1, minHeight: 48, maxHeight: 120, borderWidth: 1.5, borderColor: colors.border, borderRadius: radius.md,
                  paddingHorizontal: spacing.md, paddingVertical: 12, color: colors.text, fontFamily: fonts.regular, fontSize: 16 }} />
              <Button title="Send" onPress={() => send()} loading={sending} disabled={!text.trim()} />
            </View>
          </>
        )}
      </View>
    </KeyboardAvoidingView>
  );
}
