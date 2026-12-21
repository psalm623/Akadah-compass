import { router } from 'expo-router';
import { AppText, Card, EmptyState, ErrorState, Row, Screen, SkeletonList } from '@/components/ui';
import { useQuery, unwrap } from '@/hooks/useQuery';
import { usePlan } from '@/hooks/usePlan';
import { useTheme } from '@/hooks/useTheme';
import { supabase } from '@/lib/supabase';
import type { Mentor } from '@/types';

export default function Mentors() {
  const { colors } = useTheme();
  const { plan } = usePlan();
  const { data, loading, error, reload } = useQuery(async () =>
    unwrap<Mentor[]>(await supabase.from('mentors').select('*').eq('is_active', true).order('years_experience', { ascending: false })));

  return (
    <Screen onRefresh={reload}>
      <AppText variant="title">Mentors</AppText>
      <AppText muted>Talk to real professionals about their careers and how they got there.</AppText>
      {plan === 'parent_plus' && <AppText color={colors.success} variant="label">🎁 Parent Plus: your first session is free.</AppText>}
      {loading ? <SkeletonList /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.length ? (
        <EmptyState emoji="🧑‍🏫" title="No mentors yet" message="We're onboarding mentors. Check back soon." />
      ) : data.map((m) => (
        <Card key={m.id} onPress={() => router.push({ pathname: '/mentor/[id]', params: { id: m.id } })} accessibilityLabel={`${m.name}, ${m.profession}. Open profile`}>
          <AppText variant="subheading">{m.name}</AppText>
          <AppText color={colors.primary} variant="label">{m.profession}</AppText>
          <AppText muted numberOfLines={2}>{m.bio}</AppText>
          <Row style={{ justifyContent: 'space-between' }}>
            <AppText variant="caption" muted>{m.years_experience} yrs experience</AppText>
            <AppText variant="label">₦{m.rate.toLocaleString()} / session</AppText>
          </Row>
        </Card>
      ))}
    </Screen>
  );
}
