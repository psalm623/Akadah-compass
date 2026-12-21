import { useMemo, useState } from 'react';
import { FlatList, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CareerCard } from '@/components/CareerCard';
import { AppText, Chip, EmptyState, ErrorState, Input, OfflineBanner, Row, SkeletonList } from '@/components/ui';
import { RIASEC, RIASEC_ORDER } from '@/constants/data';
import { spacing } from '@/constants/theme';
import { useQuery } from '@/hooks/useQuery';
import { useTheme } from '@/hooks/useTheme';
import { getCareers } from '@/lib/api';
import type { RiasecType } from '@/types';

export default function Explore() {
  const { colors } = useTheme();
  const { data, loading, error, reload } = useQuery(getCareers);
  const [q, setQ] = useState('');
  const [type, setType] = useState<RiasecType | null>(null);

  const filtered = useMemo(() => (data ?? []).filter((c) => {
    const text = `${c.name} ${c.description} ${c.courses?.map((x) => x.name).join(' ')}`.toLowerCase();
    return (!q || text.includes(q.toLowerCase())) && (!type || c.riasec_code.includes(type));
  }), [data, q, type]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={['top']}>
      <OfflineBanner />
      <FlatList
        data={loading || error ? [] : filtered}
        keyExtractor={(c) => c.slug}
        contentContainerStyle={{ padding: spacing.md, gap: spacing.md }}
        onRefresh={reload}
        refreshing={false}
        ListHeaderComponent={
          <View style={{ gap: spacing.md }}>
            <AppText variant="title">Explore careers</AppText>
            <Input label="Search" placeholder="e.g. doctor, engineering, law" value={q} onChangeText={setQ} returnKeyType="search" />
            <AppText variant="label">Filter by personality</AppText>
            <Row wrap>
              <Chip label="All" selected={!type} onPress={() => setType(null)} />
              {RIASEC_ORDER.map((t) => (
                <Chip key={t} label={RIASEC[t].name} selected={type === t} onPress={() => setType(type === t ? null : t)} />
              ))}
            </Row>
            {loading && <SkeletonList />}
            {error && <ErrorState message={error} onRetry={reload} />}
          </View>
        }
        ListEmptyComponent={!loading && !error ? <EmptyState emoji="🔍" title="No careers found" message="Try a different word or clear the filter." /> : undefined}
        renderItem={({ item }) => <CareerCard career={item} showCourses={false} />}
      />
    </SafeAreaView>
  );
}
