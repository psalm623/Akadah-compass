import { router, useLocalSearchParams } from 'expo-router';
import { View } from 'react-native';
import { CareerCard, LockedCard } from '@/components/CareerCard';
import { AppText, Button, Card, EmptyState, ErrorState, GradientCard, ProgressBar, Row, Screen, SectionHeader, SkeletonList } from '@/components/ui';
import { FREE_MATCH_LIMIT, RIASEC, RIASEC_ORDER } from '@/constants/data';
import { spacing } from '@/constants/theme';
import { usePlan } from '@/hooks/usePlan';
import { useQuery, unwrap } from '@/hooks/useQuery';
import { useTheme } from '@/hooks/useTheme';
import { getCareers, getQuestions } from '@/lib/api';
import { maxScores, rankCareers } from '@/lib/riasec';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/stores/auth';
import type { QuizAttempt } from '@/types';

export default function Results() {
  const { id, studentId } = useLocalSearchParams<{ id?: string; studentId?: string }>();
  const uid = studentId ?? useAuth.getState().session!.user.id;
  const { isPremium } = usePlan();
  const { colors } = useTheme();

  const { data, loading, error, reload } = useQuery(async () => {
    let q = supabase.from('quiz_attempts').select('*');
    q = id ? q.eq('id', id) : q.eq('user_id', uid).order('created_at', { ascending: false }).limit(1);
    const [attempt, questions, careers] = await Promise.all([unwrap<QuizAttempt | null>(await q.maybeSingle()), getQuestions(), getCareers()]);
    if (!attempt) return null;
    const max = maxScores(questions);
    return { attempt, max, ranked: rankCareers(careers, attempt.scores, max) };
  }, [id, uid]);

  if (loading) return <Screen edges={[]}><SkeletonList /></Screen>;
  if (error) return <Screen edges={[]}><ErrorState message={error} onRetry={reload} /></Screen>;
  if (!data) return (
    <Screen edges={[]}>
      <EmptyState title="No results yet" message="Take the quiz to discover careers that fit you." action={<Button title="Take the quiz" onPress={() => router.replace('/quiz')} />} />
    </Screen>
  );

  const { attempt, max, ranked } = data;
  const [t1, t2] = attempt.top_types as (keyof typeof RIASEC)[];
  const visible = isPremium ? ranked : ranked.slice(0, FREE_MATCH_LIMIT);
  const locked = ranked.length - visible.length;

  return (
    <Screen edges={[]}>
      <GradientCard>
        <AppText variant="label" color="rgba(255,255,255,0.8)">Your career personality</AppText>
        <AppText variant="display" color="#fff">{RIASEC[t1].name}{'\n'}+ {RIASEC[t2].name}</AppText>
        <AppText color="rgba(255,255,255,0.9)">{RIASEC[t1].blurb} {RIASEC[t2].blurb}</AppText>
      </GradientCard>

      <Card>
        <AppText variant="subheading">Your RIASEC profile</AppText>
        {RIASEC_ORDER.map((t) => (
          <View key={t} style={{ gap: 4 }}>
            <Row style={{ justifyContent: 'space-between' }}>
              <AppText variant="label">{RIASEC[t].name} <AppText variant="caption" muted>({RIASEC[t].short})</AppText></AppText>
              <AppText variant="caption">{attempt.scores[t]}/{max[t]}</AppText>
            </Row>
            <ProgressBar value={max[t] ? attempt.scores[t] / max[t] : 0} color={RIASEC[t].color} label={`${RIASEC[t].name} score`} />
          </View>
        ))}
      </Card>

      <SectionHeader title="Your career matches" />
      <View style={{ gap: spacing.md }}>
        {visible.map((c, i) => <CareerCard key={c.id} career={c} match={c.match} rank={i + 1} />)}
        {locked > 0 && <LockedCard count={locked} />}
      </View>

      {!studentId && (
        <Row>
          <Button title="Retake quiz" kind="outline" onPress={() => router.replace('/quiz')} style={{ flex: 1 }} />
          <Button title="History" kind="ghost" onPress={() => router.push('/quiz/history')} style={{ flex: 1 }} />
        </Row>
      )}
    </Screen>
  );
}
