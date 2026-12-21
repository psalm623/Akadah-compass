import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { View } from 'react-native';
import { RIASEC } from '@/constants/data';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { Career, RiasecType } from '@/types';
import { AppText, Badge, Button, Card, CountUp, ProgressBar, Row } from './ui';

export function CareerCard({ career, match, showCourses = true, rank, index }: { career: Career; match?: number; showCourses?: boolean; rank?: number; index?: number }) {
  const { colors } = useTheme();
  const types = career.riasec_code.split('') as RiasecType[];
  const lead = RIASEC[types[0]];
  return (
    <Card
      index={index}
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
            <CountUp to={match} suffix="%" variant="title" color={colors.cta} />
            <AppText variant="caption" muted>match</AppText>
          </View>
        ) : <Ionicons name="chevron-forward" size={20} color={colors.textMuted} />}
      </Row>
      {match != null && <ProgressBar value={match / 100} height={8} delay={200 + (index ?? 0) * 70} label="Match" />}
      {showCourses && career.courses?.map((c) => (
        <View key={c.id} style={{ flexDirection: 'row', gap: spacing.sm, borderTopWidth: 1, borderTopColor: colors.soft, paddingTop: spacing.sm + 2 }}>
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
    <Card tone="locked">
      <Row gap={spacing.md}>
        <AppText style={{ fontSize: 30 }}>🔒</AppText>
        <View style={{ flex: 1 }}>
          <AppText variant="subheading">{count} more career matches</AppText>
          <AppText variant="caption" muted>Every career that fits you, with courses and JAMB subjects.</AppText>
        </View>
      </Row>
      <Button title="Unlock Premium" kind="accent" onPress={() => router.push('/plans')} />
    </Card>
  );
}
