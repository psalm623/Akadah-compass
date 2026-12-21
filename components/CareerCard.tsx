import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { View } from 'react-native';
import { RIASEC } from '@/constants/data';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { Career, RiasecType } from '@/types';
import { AppText, Badge, Button, Card, GradientCard, ProgressBar, Row } from './ui';

export function CareerCard({ career, match, showCourses = true, rank }: { career: Career; match?: number; showCourses?: boolean; rank?: number }) {
  const { colors } = useTheme();
  const types = career.riasec_code.split('') as RiasecType[];
  const lead = RIASEC[types[0]];
  return (
    <Card
      onPress={() => router.push({ pathname: '/career/[slug]', params: { slug: career.slug } })}
      accessibilityLabel={`${career.name}${match != null ? `, ${match} percent match` : ''}. Open details`}
    >
      <Row gap={spacing.md}>
        <View style={{ width: 52, height: 52, borderRadius: 18, backgroundColor: lead.color + '1F', alignItems: 'center', justifyContent: 'center' }}>
          {rank != null ? <AppText variant="heading" color={lead.color}>#{rank}</AppText> : <AppText variant="heading" color={lead.color}>{career.name[0]}</AppText>}
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <AppText variant="subheading">{career.name}</AppText>
          <Row gap={6} wrap>{types.map((t) => <Badge key={t} label={RIASEC[t]?.name ?? t} tone="muted" />)}</Row>
        </View>
        {match != null ? (
          <View style={{ alignItems: 'flex-end' }}>
            <AppText variant="heading" color={colors.accentText}>{match}%</AppText>
            <AppText variant="caption" muted>match</AppText>
          </View>
        ) : <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
      </Row>
      {match != null && <ProgressBar value={match / 100} color={colors.accent} height={6} label="Match" />}
      {showCourses && career.courses?.map((c) => (
        <View key={c.id} style={{ flexDirection: 'row', gap: spacing.sm, backgroundColor: colors.background, padding: spacing.sm + 2, borderRadius: 14 }}>
          <Ionicons name="book" size={16} color={colors.primary} style={{ marginTop: 3 }} />
          <View style={{ flex: 1 }}>
            <AppText variant="label">{c.name}</AppText>
            <AppText variant="caption" muted>JAMB: {c.jamb_subjects}</AppText>
          </View>
        </View>
      ))}
      {!showCourses && career.salary_range && <AppText variant="caption" muted>💰 {career.salary_range}</AppText>}
    </Card>
  );
}

export function LockedCard({ count }: { count: number }) {
  return (
    <GradientCard>
      <Row gap={spacing.md}>
        <View style={{ width: 52, height: 52, borderRadius: 18, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
          <Ionicons name="lock-closed" size={24} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <AppText variant="subheading" color="#fff">{count} more career matches</AppText>
          <AppText variant="caption" color="rgba(255,255,255,0.85)">Every career that fits you, with courses and JAMB subjects.</AppText>
        </View>
      </Row>
      <Button title="Unlock Premium" kind="accent" icon="star" onPress={() => router.push('/plans')} />
    </GradientCard>
  );
}
