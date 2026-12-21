import { router } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { AppText, Banner, Button, ErrorState, PressableScale, ProgressBar, Row, Screen, SkeletonList, tick } from '@/components/ui';
import { ANSWER_OPTIONS } from '@/constants/data';
import { fonts, MIN_TOUCH, radius, spacing } from '@/constants/theme';
import { useQuery } from '@/hooks/useQuery';
import { useTheme } from '@/hooks/useTheme';
import { getQuestions, markChecklist } from '@/lib/api';
import { rankTypes, scoreQuiz } from '@/lib/riasec';
import { friendlyError, supabase } from '@/lib/supabase';
import { useAuth } from '@/stores/auth';

export default function Quiz() {
  const { colors } = useTheme();
  const { session, profile, refreshProfile } = useAuth();
  const { data: questions, loading, error, reload } = useQuery(getQuestions);
  const [i, setI] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  if (loading) return <Screen edges={[]}><SkeletonList count={5} height={60} /></Screen>;
  if (error || !questions) return <Screen edges={[]}><ErrorState message={error ?? 'No questions'} onRetry={reload} /></Screen>;
  if (!questions.length) return <Screen edges={[]}><ErrorState message="The quiz isn't set up yet." /></Screen>;

  const q = questions[i];
  const last = i === questions.length - 1;
  const answered = answers[q.id] !== undefined;

  const finish = async (final: Record<string, number>) => {
    setSaving(true); setSaveError(null);
    try {
      const scores = scoreQuiz(questions, final);
      const { data, error } = await supabase.from('quiz_attempts')
        .insert({ user_id: session!.user.id, answers: final, scores, top_types: rankTypes(scores) })
        .select('id').single();
      if (error) throw error;
      await markChecklist(session!.user.id, profile?.checklist ?? null, { took_quiz: true });
      refreshProfile();
      router.replace({ pathname: '/quiz/results', params: { id: data.id } });
    } catch (e) {
      setSaveError(friendlyError(e));
    } finally {
      setSaving(false);
    }
  };

  const choose = (value: number) => {
    const next = { ...answers, [q.id]: value };
    setAnswers(next);
    if (!last) setTimeout(() => setI((n) => n + 1), 180);
  };

  return (
    <Screen edges={[]} scroll>
      <Row style={{ justifyContent: 'space-between' }}>
        <AppText variant="label" muted>Question {i + 1} of {questions.length}</AppText>
        <AppText variant="label" color={colors.cta}>{Math.round(((i + (answered ? 1 : 0)) / questions.length) * 100)}%</AppText>
      </Row>
      <ProgressBar value={(i + (answered ? 1 : 0)) / questions.length} height={10} label="Quiz progress" />
      <Animated.View key={q.id} entering={FadeInRight.duration(250)} style={{ gap: spacing.md, marginTop: spacing.md }}>
        <View style={{ minHeight: 110, gap: 6 }}>
          <AppText variant="title">{q.text}</AppText>
          <AppText muted>Be honest. There are no wrong answers.</AppText>
        </View>
        <View accessibilityRole="radiogroup" style={{ gap: spacing.sm }}>
          {ANSWER_OPTIONS.map((o) => {
            const selected = answers[q.id] === o.value;
            return (
              <PressableScale
                key={o.value}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={o.label}
                onPress={() => { tick('select'); choose(o.value); }}
                style={{
                  minHeight: MIN_TOUCH + 14, borderRadius: radius.md, borderWidth: 2, paddingHorizontal: spacing.md,
                  flexDirection: 'row', alignItems: 'center', gap: spacing.md,
                  borderColor: selected ? colors.primary : colors.soft,
                  backgroundColor: selected ? colors.soft : colors.surface,
                }}
              >
                <View style={{ width: 22, height: 22, borderRadius: 11, borderWidth: 2, borderColor: selected ? colors.primary : colors.textMuted,
                  alignItems: 'center', justifyContent: 'center' }}>
                  {selected && <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary }} />}
                </View>
                <AppText style={{ flex: 1, fontFamily: selected ? fonts.semibold : fonts.regular, fontSize: 16 }}>{o.label}</AppText>
              </PressableScale>
            );
          })}
        </View>
      </Animated.View>
      {saveError && <Banner kind="error">{saveError}</Banner>}
      <Row style={{ marginTop: spacing.md }}>
        <Button title="Back" kind="ghost" disabled={i === 0} onPress={() => setI((n) => n - 1)} style={{ flex: 1 }} />
        {last ? (
          <Button title="See my results" kind="accent" disabled={!answered} loading={saving} onPress={() => finish(answers)} style={{ flex: 2 }} />
        ) : (
          <Button title="Next" disabled={!answered} onPress={() => setI((n) => n + 1)} style={{ flex: 2 }} />
        )}
      </Row>
    </Screen>
  );
}
