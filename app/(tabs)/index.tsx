import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import Ionicons from '@expo/vector-icons/Ionicons';
import { ParentDashboard } from '@/components/ParentDashboard';
import { AppText, Card, ErrorState, Row, Screen, Skeleton, Button } from '@/components/ui';
import { CHECKLIST_ITEMS, RIASEC } from '@/constants/data';
import { MIN_TOUCH, spacing } from '@/constants/theme';
import { useQuery } from '@/hooks/useQuery';
import { useTheme } from '@/hooks/useTheme';
import { getLatestAttempt, getUpcomingEvents, markChecklist } from '@/lib/api';
import { useAuth } from '@/stores/auth';
import type { RiasecType } from '@/types';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

export default function Home() {
  const { profile, session, refreshProfile } = useAuth();
  const { colors } = useTheme();
  const uid = session!.user.id;
  const firstName = profile?.full_name?.split(' ')[0] ?? 'there';

  const { data, loading, error, reload } = useQuery(async () => {
    const [attempt, events] = await Promise.all([getLatestAttempt(uid), getUpcomingEvents(1)]);
    return { attempt, next: events[0] ?? null };
  }, [uid]);

  if (profile?.role === 'parent') {
    return (
      <Screen onRefresh={reload}>
        <AppText variant="title">{greeting()}, {firstName} 👋</AppText>
        <ParentDashboard />
      </Screen>
    );
  }

  const checklist = profile?.checklist ?? {};
  const derived: Record<string, boolean> = { ...checklist, took_quiz: !!checklist.took_quiz || !!data?.attempt };
  const done = CHECKLIST_ITEMS.filter((i) => derived[i.key]).length;

  const toggle = async (key: string) => {
    // took_quiz / checked_admission are ticked automatically; the rest are manual.
    if (key === 'took_quiz' || key === 'checked_admission') return;
    await markChecklist(uid, checklist, { [key]: !checklist[key] });
    refreshProfile();
  };

  const top = data?.attempt?.top_types as RiasecType[] | undefined;

  return (
    <Screen onRefresh={reload} refreshing={false}>
      <AppText variant="title">{greeting()}, {firstName} 👋</AppText>
      <AppText muted>{profile?.class_level ? `${profile.class_level} · ` : ''}Let's plan your future.</AppText>

      {loading ? <Skeleton height={130} /> : error ? <ErrorState message={error} onRetry={reload} /> : top ? (
        <Card onPress={() => router.push('/quiz/results')} accessibilityLabel="Open your quiz results"
          style={{ backgroundColor: colors.primary, borderColor: colors.primary }}>
          <AppText variant="caption" color={colors.onPrimary}>Your career personality</AppText>
          <AppText variant="heading" color={colors.onPrimary}>{top.slice(0, 2).map((t) => RIASEC[t].name).join(' + ')}</AppText>
          <AppText color={colors.onPrimary}>{RIASEC[top[0]].blurb}</AppText>
          <AppText variant="label" color={colors.onPrimary}>See your career matches →</AppText>
        </Card>
      ) : (
        <Card style={{ backgroundColor: colors.primary, borderColor: colors.primary }}>
          <AppText variant="heading" color={colors.onPrimary}>Find careers that fit you</AppText>
          <AppText color={colors.onPrimary}>12 quick questions · about 3 minutes</AppText>
          <Button title="Take the quiz" kind="accent" onPress={() => router.push('/quiz')} />
        </Card>
      )}

      <Card onPress={() => router.push('/calendar')} accessibilityLabel="Open admission calendar">
        <Row style={{ justifyContent: 'space-between' }}>
          <AppText variant="subheading">📅 Next deadline</AppText>
          <AppText variant="label" color={colors.primary}>Calendar →</AppText>
        </Row>
        {loading ? <Skeleton /> : data?.next ? (
          <>
            <AppText variant="label">{data.next.title}</AppText>
            <AppText muted>{new Date(data.next.date).toDateString()} · {daysUntil(data.next.date)}</AppText>
          </>
        ) : <AppText muted>No upcoming deadlines yet.</AppText>}
      </Card>

      <Row>
        <Card style={{ flex: 1 }} onPress={() => router.push('/counsellor')} accessibilityLabel="Ask the AI counsellor">
          <AppText style={{ fontSize: 24 }}>🤖</AppText>
          <AppText variant="label">Ask the AI counsellor</AppText>
        </Card>
        <Card style={{ flex: 1 }} onPress={() => router.push('/report')} accessibilityLabel="Get my PDF report">
          <AppText style={{ fontSize: 24 }}>📄</AppText>
          <AppText variant="label">My PDF report</AppText>
        </Card>
      </Row>

      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <AppText variant="subheading">Your progress</AppText>
          <AppText variant="label" color={colors.accentText}>{done}/{CHECKLIST_ITEMS.length}</AppText>
        </Row>
        {CHECKLIST_ITEMS.map((item) => {
          const checked = !!derived[item.key];
          return (
            <Pressable key={item.key} onPress={() => toggle(item.key)} accessibilityRole="checkbox"
              accessibilityState={{ checked }} accessibilityLabel={item.label}
              style={{ minHeight: MIN_TOUCH, flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
              <Ionicons name={checked ? 'checkmark-circle' : 'ellipse-outline'} size={24} color={checked ? colors.success : colors.textMuted} />
              <AppText style={{ flex: 1, textDecorationLine: checked ? 'line-through' : 'none' }}>{item.label}</AppText>
            </Pressable>
          );
        })}
        <View />
      </Card>
    </Screen>
  );
}

function daysUntil(date: string) {
  const d = Math.ceil((new Date(date).getTime() - Date.now()) / 86400000);
  return d <= 0 ? 'today' : d === 1 ? 'tomorrow' : `in ${d} days`;
}
