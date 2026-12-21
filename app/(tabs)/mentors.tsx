import { router } from 'expo-router';
import { View } from 'react-native';
import { AppText, Badge, Banner, Card, EmptyState, ErrorState, Hero, Row, Screen, SkeletonList } from '@/components/ui';
import { spacing } from '@/constants/theme';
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
    <Screen onRefresh={reload} header={<Hero eyebrow="Mentors" title="Learn from the pros" subtitle="Talk to real professionals about their careers and how they got there." />}>
      {plan === 'parent_plus' && <Banner kind="success">🎁 Parent Plus: your first session is free.</Banner>}
      {loading ? <SkeletonList /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.length ? (
        <EmptyState emoji="🧑‍🏫" title="No mentors yet" message="We're onboarding mentors. Check back soon." />
      ) : data.map((m) => (
        <Card key={m.id} onPress={() => router.push({ pathname: '/mentor/[id]', params: { id: m.id } })} accessibilityLabel={`${m.name}, ${m.profession}. Open profile`}>
          <Row gap={spacing.md}>
            <View style={{ width: 56, height: 56, borderRadius: 20, backgroundColor: colors.primary + '1F', alignItems: 'center', justifyContent: 'center' }}>
              <AppText variant="heading" color={colors.primary}>{m.name.replace(/^Demo Mentor:\s*/, '').split(' ').map((w) => w[0]).join('').slice(0, 2)}</AppText>
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="subheading">{m.name}</AppText>
              <AppText color={colors.primary} variant="label">{m.profession}</AppText>
            </View>
          </Row>
          <AppText muted numberOfLines={2}>{m.bio}</AppText>
          <Row style={{ justifyContent: 'space-between' }}>
            <Badge label={`${m.years_experience} yrs experience`} tone="muted" />
            <AppText variant="subheading" color={colors.accentText}>₦{m.rate.toLocaleString()}<AppText variant="caption" muted> / session</AppText></AppText>
          </Row>
        </Card>
      ))}
    </Screen>
  );
}
