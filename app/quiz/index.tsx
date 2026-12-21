import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';
import { AppText, Banner, Button, ErrorState, ProgressBar, Row, Screen, SkeletonList } from '@/components/ui';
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
      <AppText variant="label" muted>Question {i + 1} of {questions.length}</AppText>
      <ProgressBar value={(i + (answered ? 1 : 0)) / questions.length} label="Quiz progress" />
      <Animated.View key={q.id} entering={FadeInRight.duration(250)} style={{ gap: spacing.md, marginTop: spacing.md }}>
        <AppText variant="heading" style={{ minHeight: 80 }}>{q.text}</AppText>
        <View accessibilityRole="radiogroup" style={{ gap: spacing.sm }}>
          {ANSWER_OPTIONS.map((o) => {
            const selected = answers[q.id] === o.value;
            return (
              <Pressable
                key={o.value}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                accessibilityLabel={o.label}
                onPress={() => choose(o.value)}
                style={({ pressed }) => ({
                  minHeight: MIN_TOUCH + 12, borderRadius: radius.md, borderWidth: 2, paddingHorizontal: spacing.md, justifyContent: 'center',
                  borderColor: selected ? colors.primary : colors.border,
                  backgroundColor: selected ? colors.surfaceAlt : pressed ? colors.surfaceAlt : colors.surface,
                })}
              >
                <AppText style={{ fontFamily: selected ? fonts.semibold : fonts.regular, fontSize: 16 }}>{o.label}</AppText>
              </Pressable>
            );
          })}
        </View>
      </Animated.View>
      {saveError && <Banner kind="error">{saveError}</Banner>}
      <Row style={{ marginTop: spacing.md }}>
        <Button title="Back" kind="outline" disabled={i === 0} onPress={() => setI((n) => n - 1)} style={{ flex: 1 }} />
        {last ? (
          <Button title="See my results" kind="accent" disabled={!answered} loading={saving} onPress={() => finish(answers)} style={{ flex: 2 }} />
        ) : (
          <Button title="Next" disabled={!answered} onPress={() => setI((n) => n + 1)} style={{ flex: 2 }} />
        )}
      </Row>
    </Screen>
  );
}
