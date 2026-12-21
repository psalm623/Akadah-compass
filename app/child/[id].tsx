import Ionicons from '@expo/vector-icons/Ionicons';
import { router, Stack, useLocalSearchParams } from 'expo-router';
import { AppText, Button, Card, ErrorState, Row, Screen, SkeletonList } from '@/components/ui';
import { CHECKLIST_ITEMS, RIASEC } from '@/constants/data';
import { useQuery, unwrap } from '@/hooks/useQuery';
import { useTheme } from '@/hooks/useTheme';
import { getLatestAttempt, getLatestCheck } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import type { RiasecType } from '@/types';

export default function ChildProgress() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { colors } = useTheme();
  const { data, loading, error, reload } = useQuery(async () => {
    const [child, attempt, check] = await Promise.all([
      unwrap<any>(await supabase.from('profiles').select('full_name, class_level, state, checklist').eq('id', id).single()),
      getLatestAttempt(id), getLatestCheck(id),
    ]);
    return { child, attempt, check };
  }, [id]);

  if (loading) return <Screen edges={[]}><SkeletonList /></Screen>;
  if (error || !data) return <Screen edges={[]}><ErrorState message={error ?? 'Not found'} onRetry={reload} /></Screen>;
  const { child, attempt, check } = data;
  const top = attempt?.top_types as RiasecType[] | undefined;

  return (
    <Screen edges={[]} onRefresh={reload}>
      <Stack.Screen options={{ title: child.full_name ?? 'Child' }} />
      <AppText variant="title">{child.full_name}</AppText>
      <AppText muted>{[child.class_level, child.state].filter(Boolean).join(' · ')}</AppText>
      <Card>
        <AppText variant="subheading">Career personality</AppText>
        {top ? (
          <>
            <AppText variant="heading" color={colors.primary}>{top.slice(0, 2).map((t) => RIASEC[t].name).join(' + ')}</AppText>
            <Button title="See career matches" kind="outline" onPress={() => router.push({ pathname: '/quiz/results', params: { studentId: id } })} />
          </>
        ) : <AppText muted>Not taken yet. Encourage them to take the 3-minute quiz!</AppText>}
      </Card>
      <Card>
        <AppText variant="subheading">Checklist</AppText>
        {CHECKLIST_ITEMS.map((i) => {
          const ok = !!child.checklist?.[i.key] || (i.key === 'took_quiz' && !!attempt);
          return (
            <Row key={i.key}>
              <Ionicons name={ok ? 'checkmark-circle' : 'ellipse-outline'} size={22} color={ok ? colors.success : colors.textMuted} />
              <AppText>{i.label}</AppText>
            </Row>
          );
        })}
      </Card>
      {check && (
        <Card>
          <AppText variant="subheading">Latest admission check</AppText>
          <AppText>{check.course?.name} · JAMB {check.jamb_score}</AppText>
          <AppText muted>Safe: {check.result.safe?.length ?? 0} · Possible: {check.result.possible?.length ?? 0} · Reach: {check.result.reach?.length ?? 0}</AppText>
        </Card>
      )}
      <Button title="📄 Download report" kind="accent" onPress={() => router.push({ pathname: '/report', params: { studentId: id } })} />
    </Screen>
  );
}
