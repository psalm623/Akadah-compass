import { useMemo, useState } from 'react';
import { FlatList, ScrollView, View } from 'react-native';
import { CareerCard } from '@/components/CareerCard';
import { AppText, Chip, EmptyState, ErrorState, Hero, Input, OfflineBanner, Row, SkeletonList } from '@/components/ui';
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
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <OfflineBanner />
      <FlatList
        data={loading || error ? [] : filtered}
        keyExtractor={(c) => c.slug}
        contentContainerStyle={{ paddingBottom: spacing.xl, gap: spacing.md }}
        showsVerticalScrollIndicator={false}
        onRefresh={reload}
        refreshing={false}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          <View style={{ gap: spacing.md }}>
            <Hero eyebrow="Explore" title="Find your path" subtitle={`${data?.length ?? 16} careers, with the courses and JAMB subjects that lead there.`} />
            <View style={{ paddingHorizontal: spacing.md + 4, gap: spacing.md }}>
              <Input label="Search" placeholder="e.g. doctor, engineering, law" value={q} onChangeText={setQ} returnKeyType="search" />
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ gap: 8, paddingHorizontal: spacing.md + 4 }}>
              <Chip label="All" selected={!type} onPress={() => setType(null)} />
              {RIASEC_ORDER.map((t) => (
                <Chip key={t} label={RIASEC[t].name} selected={type === t} onPress={() => setType(type === t ? null : t)} />
              ))}
            </ScrollView>
            <View style={{ paddingHorizontal: spacing.md + 4, gap: spacing.md }}>
              {!loading && !error && <AppText variant="caption" muted>{filtered.length} result{filtered.length === 1 ? '' : 's'}</AppText>}
              {loading && <SkeletonList />}
              {error && <ErrorState message={error} onRetry={reload} />}
            </View>
          </View>
        }
        ListEmptyComponent={!loading && !error ? <EmptyState emoji="🔍" title="No careers found" message="Try a different word or clear the filter." /> : undefined}
        renderItem={({ item, index }) => <View style={{ paddingHorizontal: spacing.md + 4 }}><CareerCard career={item} showCourses={false} index={index} /></View>}
      />
    </View>
  );
}
