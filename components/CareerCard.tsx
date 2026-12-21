import { router } from 'expo-router';
import { View } from 'react-native';
import { RIASEC } from '@/constants/data';
import { spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { Career, RiasecType } from '@/types';
import { AppText, Button, Card, Chip, ProgressBar, Row } from './ui';

export function CareerCard({ career, match, showCourses = true }: { career: Career; match?: number; showCourses?: boolean }) {
  const { colors } = useTheme();
  const types = career.riasec_code.split('') as RiasecType[];
  return (
    <Card
      onPress={() => router.push({ pathname: '/career/[slug]', params: { slug: career.slug } })}
      accessibilityLabel={`${career.name}${match != null ? `, ${match} percent match` : ''}. Open details`}
    >
      <Row style={{ justifyContent: 'space-between' }}>
        <AppText variant="subheading" style={{ flex: 1 }}>{career.name}</AppText>
        {match != null && <AppText variant="subheading" color={colors.accentText}>{match}%</AppText>}
      </Row>
      {match != null && <ProgressBar value={match / 100} color={colors.accent} height={6} label="Match" />}
      <Row wrap>{types.map((t) => <Chip key={t} label={RIASEC[t]?.name ?? t} />)}</Row>
      {showCourses && career.courses?.map((c) => (
        <View key={c.id} style={{ gap: 2 }}>
          <AppText variant="label">📘 {c.name}</AppText>
          <AppText variant="caption" muted>JAMB: {c.jamb_subjects}</AppText>
        </View>
      ))}
    </Card>
  );
}

export function LockedCard({ count }: { count: number }) {
  const { colors } = useTheme();
  return (
    <Card style={{ alignItems: 'center', borderStyle: 'dashed', borderColor: colors.accent, paddingVertical: spacing.lg }}>
      <AppText style={{ fontSize: 30 }} accessibilityElementsHidden>🔒</AppText>
      <AppText variant="subheading">{count} more career matches</AppText>
      <AppText muted style={{ textAlign: 'center' }}>See every career that fits you, with courses and JAMB subjects.</AppText>
      <Button title="Unlock Premium" kind="accent" onPress={() => router.push('/plans')} style={{ alignSelf: 'stretch' }} />
    </Card>
  );
}
