import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { PremiumGate } from '@/components/PremiumGate';
import { AppText, Banner, Button, Card, EmptyState, ErrorState, Screen, SkeletonList } from '@/components/ui';
import { useQuery, unwrap } from '@/hooks/useQuery';
import { getCareers, getLatestAttempt, getLatestCheck, getQuestions } from '@/lib/api';
import { shareReport } from '@/lib/report';
import { maxScores, rankCareers } from '@/lib/riasec';
import { friendlyError, supabase } from '@/lib/supabase';
import { useAuth } from '@/stores/auth';

export default function Report() {
  const { studentId } = useLocalSearchParams<{ studentId?: string }>();
  const me = useAuth((s) => s.profile);
  const uid = studentId ?? useAuth.getState().session!.user.id;
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const { data, loading, error, reload } = useQuery(async () => {
    const [student, attempt, check, questions, careers] = await Promise.all([
      studentId ? unwrap<any>(await supabase.from('profiles').select('full_name, class_level').eq('id', studentId).single()) : Promise.resolve(me),
      getLatestAttempt(uid), getLatestCheck(uid), getQuestions(), getCareers(),
    ]);
    if (!attempt) return null;
    const max = maxScores(questions);
    return { student, attempt, check, max, careers: rankCareers(careers, attempt.scores, max) };
  }, [uid]);

  const generate = async () => {
    if (!data) return;
    setBusy(true); setErr(null);
    try {
      await shareReport({ name: data.student?.full_name ?? 'Student', classLevel: data.student?.class_level ?? null, attempt: data.attempt, max: data.max, careers: data.careers, check: data.check });
    } catch (e) { setErr(friendlyError(e)); } finally { setBusy(false); }
  };

  return (
    <Screen edges={[]}>
      <PremiumGate feature="The personalised PDF report">
        {loading ? <SkeletonList count={2} /> : error ? <ErrorState message={error} onRetry={reload} /> : !data ? (
          <EmptyState emoji="📄" title="Take the quiz first" message="Your report is built from your quiz results."
            action={!studentId ? <Button title="Take the quiz" onPress={() => router.push('/quiz')} /> : undefined} />
        ) : (
          <>
            <Card>
              <AppText variant="heading">Your report includes</AppText>
              <AppText>• Personality type and score bars</AppText>
              <AppText>• Top 5 career matches with courses & JAMB subjects</AppText>
              <AppText>• {data.check ? 'Your latest admission check' : 'Admission check (run the Checker to include it)'}</AppText>
              <AppText>• A step-by-step roadmap to admission</AppText>
            </Card>
            {err && <Banner kind="error">{err}</Banner>}
            <Button title="Create & share PDF" kind="accent" loading={busy} onPress={generate} />
          </>
        )}
      </PremiumGate>
    </Screen>
  );
}
