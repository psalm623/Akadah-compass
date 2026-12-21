import { router } from 'expo-router';
import { AppText, Button, Card, EmptyState, ErrorState, Screen, SkeletonList } from '@/components/ui';
import { RIASEC } from '@/constants/data';
import { useQuery } from '@/hooks/useQuery';
import { getAttempts } from '@/lib/api';
import { useAuth } from '@/stores/auth';
import type { RiasecType } from '@/types';

export default function History() {
  const uid = useAuth((s) => s.session!.user.id);
  const { data, loading, error, reload } = useQuery(() => getAttempts(uid), [uid]);
  if (loading) return <Screen edges={[]}><SkeletonList /></Screen>;
  if (error) return <Screen edges={[]}><ErrorState message={error} onRetry={reload} /></Screen>;
  return (
    <Screen edges={[]} onRefresh={reload}>
      {!data?.length ? (
        <EmptyState title="No attempts yet" action={<Button title="Take the quiz" onPress={() => router.replace('/quiz')} />} />
      ) : data.map((a) => (
        <Card key={a.id} onPress={() => router.push({ pathname: '/quiz/results', params: { id: a.id } })}
          accessibilityLabel={`Attempt from ${new Date(a.created_at).toDateString()}`}>
          <AppText variant="subheading">{(a.top_types as RiasecType[]).slice(0, 2).map((t) => RIASEC[t].name).join(' + ')}</AppText>
          <AppText muted>{new Date(a.created_at).toLocaleString()}</AppText>
        </Card>
      ))}
    </Screen>
  );
}
