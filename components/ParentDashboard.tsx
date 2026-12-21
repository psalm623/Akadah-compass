import { router } from 'expo-router';
import { View } from 'react-native';
import { RIASEC, CHECKLIST_ITEMS } from '@/constants/data';
import { spacing } from '@/constants/theme';
import { useQuery, unwrap } from '@/hooks/useQuery';
import { useTheme } from '@/hooks/useTheme';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/stores/auth';
import type { RiasecType } from '@/types';
import { AppText, Button, Card, EmptyState, ErrorState, ProgressBar, SkeletonList } from './ui';

export function ParentDashboard() {
  const { colors } = useTheme();
  const uid = useAuth((s) => s.session!.user.id);
  const { data, loading, error, reload } = useQuery(async () => {
    const links = unwrap<any[]>(await supabase.from('parent_links').select('student_id, status').eq('parent_id', uid).neq('status', 'revoked'));
    const active = links.filter((l) => l.status === 'active').map((l) => l.student_id);
    const [kids, attempts] = await Promise.all([
      active.length ? unwrap<any[]>(await supabase.from('profiles').select('id, full_name, class_level, checklist').in('id', active)) : [],
      active.length ? unwrap<any[]>(await supabase.from('quiz_attempts').select('user_id, top_types, created_at').in('user_id', active).order('created_at', { ascending: false })) : [],
    ]);
    return { pending: links.filter((l) => l.status === 'pending').length, kids: kids.map((k) => ({ ...k, attempt: attempts.find((a) => a.user_id === k.id) })) };
  }, [uid]);

  if (loading) return <SkeletonList count={2} />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  return (
    <View style={{ gap: spacing.md }}>
      <AppText variant="heading">Your children</AppText>
      {data!.pending > 0 && <AppText muted>{data!.pending} link request(s) waiting for your child to approve in their Profile tab.</AppText>}
      {!data!.kids.length ? (
        <EmptyState emoji="👪" title="No child linked yet" message="Ask your child for their link code (in their Profile tab), or use their email."
          action={<Button title="Link a child" onPress={() => router.push('/link-child')} />} />
      ) : data!.kids.map((k) => {
        const done = CHECKLIST_ITEMS.filter((i) => k.checklist?.[i.key] || (i.key === 'took_quiz' && k.attempt)).length;
        const top = k.attempt?.top_types as RiasecType[] | undefined;
        return (
          <Card key={k.id} onPress={() => router.push({ pathname: '/child/[id]', params: { id: k.id } })} accessibilityLabel={`Open ${k.full_name}'s progress`}>
            <AppText variant="subheading">{k.full_name ?? 'Student'} {k.class_level ? `· ${k.class_level}` : ''}</AppText>
            <AppText color={colors.primary}>{top ? top.slice(0, 2).map((t) => RIASEC[t].name).join(' + ') : 'Has not taken the quiz yet'}</AppText>
            <ProgressBar value={done / CHECKLIST_ITEMS.length} color={colors.accent} label="Checklist progress" />
            <AppText variant="caption" muted>{done}/{CHECKLIST_ITEMS.length} steps done</AppText>
          </Card>
        );
      })}
      {!!data!.kids.length && <Button title="Link another child" kind="outline" onPress={() => router.push('/link-child')} />}
      <Button title="Browse mentors" kind="ghost" onPress={() => router.push('/mentors')} />
    </View>
  );
}
