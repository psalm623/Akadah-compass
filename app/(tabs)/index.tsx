import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { Pressable, View } from 'react-native';
import { ParentDashboard } from '@/components/ParentDashboard';
import {
  ActionTile, AppText, Badge, Button, Card, ErrorState, Hero, IconBubble, PathChart, ProgressBar, Row, Screen,
  SectionHeader, Skeleton,
} from '@/components/ui';
import { CHECKLIST_ITEMS, RIASEC } from '@/constants/data';
import { MIN_TOUCH, spacing } from '@/constants/theme';
import { usePlan } from '@/hooks/usePlan';
import { useQuery } from '@/hooks/useQuery';
import { useTheme } from '@/hooks/useTheme';
import { getLatestAttempt, getUpcomingEvents, markChecklist } from '@/lib/api';
import { useAuth } from '@/stores/auth';
import type { RiasecType } from '@/types';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
}

function daysUntil(date: string) {
  const d = Math.ceil((new Date(date).getTime() - Date.now()) / 86400000);
  return d <= 0 ? 'Today' : d === 1 ? 'Tomorrow' : `${d} days`;
}

export default function Home() {
  const { profile, session, refreshProfile } = useAuth();
  const { isPremium } = usePlan();
  const { colors } = useTheme();
  const uid = session!.user.id;
  const firstName = profile?.full_name?.split(' ')[0] ?? 'there';

  const { data, loading, error, reload } = useQuery(async () => {
    const [attempt, events] = await Promise.all([getLatestAttempt(uid), getUpcomingEvents(1)]);
    return { attempt, next: events[0] ?? null };
  }, [uid]);

  const avatar = (
    <Pressable onPress={() => router.push('/profile')} accessibilityRole="button" accessibilityLabel="Open profile"
      style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.18)', alignItems: 'center', justifyContent: 'center' }}>
      <AppText variant="subheading" color="#fff">{firstName[0]?.toUpperCase()}</AppText>
    </Pressable>
  );

  if (profile?.role === 'parent') {
    return (
      <Screen onRefresh={reload} header={<Hero eyebrow={greeting()} title={`${firstName} 👋`} subtitle="Follow your child's journey to university." right={avatar} />}>
        <ParentDashboard />
      </Screen>
    );
  }

  const checklist = profile?.checklist ?? {};
  const derived: Record<string, boolean> = { ...checklist, took_quiz: !!checklist.took_quiz || !!data?.attempt };
  const done = CHECKLIST_ITEMS.filter((i) => derived[i.key]).length;
  const top = data?.attempt?.top_types as RiasecType[] | undefined;

  const toggle = async (key: string) => {
    if (key === 'took_quiz' || key === 'checked_admission') return; // ticked automatically
    await markChecklist(uid, checklist, { [key]: !checklist[key] });
    refreshProfile();
  };

  return (
    <Screen
      onRefresh={reload}
      header={
        <Hero
          eyebrow={greeting()}
          title={`${firstName} 👋`}
          subtitle={profile?.class_level ? `${profile.class_level} · Let's map out your future.` : "Let's map out your future."}
          right={avatar}
        >
          <Row gap={spacing.sm}>
            <Badge label={isPremium ? '★ Premium' : 'Explorer plan'} tone="glass" />
          </Row>
        </Hero>
      }
    >
      {loading ? <Skeleton height={160} style={{ borderRadius: 24 }} /> : error ? <Card><ErrorState message={error} onRetry={reload} /></Card> : top ? (
        <Card tone="indigo" index={0} onPress={() => router.push('/quiz/results')} accessibilityLabel="Open your quiz results">
          <Row style={{ justifyContent: 'space-between' }}>
            <AppText variant="label" color={colors.onHeaderMuted}>Your career personality</AppText>
            <Ionicons name="arrow-forward-circle" size={28} color={colors.cta} />
          </Row>
          <Row gap={spacing.md}>
            {top.slice(0, 2).map((t) => (
              <View key={t} style={{ flex: 1, gap: 6 }}>
                <View style={{ width: 44, height: 44, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' }}>
                  <AppText variant="heading" color="#fff">{t}</AppText>
                </View>
                <AppText variant="heading" color="#fff">{RIASEC[t].name}</AppText>
              </View>
            ))}
          </Row>
          <AppText color={colors.onHeaderMuted}>{RIASEC[top[0]].blurb}</AppText>
        </Card>
      ) : (
        <>
          <Card index={0} style={{ paddingTop: 22 }}><PathChart height={110} /></Card>
          <AppText variant="display">Don't pick a course blindly.</AppText>
          <AppText muted style={{ fontSize: 17, lineHeight: 25 }}>12 quick questions · about 3 minutes. Find careers that fit you and the JAMB subjects you need.</AppText>
          <Button title="Take the quiz" kind="accent" onPress={() => router.push('/quiz')} />
        </>
      )}

      <Row gap={spacing.md}>
        <ActionTile icon="chatbubbles" index={1} label="AI counsellor" sub="Ask anything" color={colors.primary} onPress={() => router.push('/counsellor')} />
        <ActionTile icon="document-text" index={2} label="My report" sub="PDF to share" color={colors.accent} onPress={() => router.push('/report')} />
      </Row>
      <Row gap={spacing.md}>
        <ActionTile icon="school" index={3} label="Check chances" sub="JAMB + O'level" color="#14866D" onPress={() => router.push('/checker')} />
        <ActionTile icon="compass" index={4} label="Explore" sub="16 careers" color="#B0388F" onPress={() => router.push('/explore')} />
      </Row>

      <SectionHeader title="Next deadline" action="Calendar" onAction={() => router.push('/calendar')} />
      <Card index={5} onPress={() => router.push('/calendar')} accessibilityLabel="Open admission calendar">
        {loading ? <Skeleton height={40} /> : data?.next ? (
          <Row gap={spacing.md}>
            <View style={{ width: 60, paddingVertical: 8, borderRadius: 16, backgroundColor: colors.accent + '1F', alignItems: 'center' }}>
              <AppText variant="caption" color={colors.accentText}>{new Date(data.next.date).toLocaleString('en', { month: 'short' }).toUpperCase()}</AppText>
              <AppText variant="heading" color={colors.accentText}>{new Date(data.next.date).getDate()}</AppText>
            </View>
            <View style={{ flex: 1 }}>
              <AppText variant="label">{data.next.title}</AppText>
              <AppText variant="caption" muted>{daysUntil(data.next.date)} to go</AppText>
            </View>
          </Row>
        ) : <AppText muted>No upcoming deadlines yet.</AppText>}
      </Card>

      <SectionHeader title="Your journey" />
      <Card index={6}>
        <Row style={{ justifyContent: 'space-between' }}>
          <AppText variant="label" muted>{done} of {CHECKLIST_ITEMS.length} steps complete</AppText>
          <AppText variant="heading" color={colors.cta} style={{ fontFamily: 'Outfit_800ExtraBold' }}>{Math.round((done / CHECKLIST_ITEMS.length) * 100)}%</AppText>
        </Row>
        <ProgressBar value={done / CHECKLIST_ITEMS.length} height={10} label="Journey progress" />
        {CHECKLIST_ITEMS.map((item, i) => {
          const checked = !!derived[item.key];
          return (
            <Pressable key={item.key} onPress={() => toggle(item.key)} accessibilityRole="checkbox"
              accessibilityState={{ checked }} accessibilityLabel={item.label}
              style={{ minHeight: MIN_TOUCH + 8, flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
              {checked ? <IconBubble name="checkmark" color={colors.success} size={16} />
                : <View style={{ width: 32, height: 32, borderRadius: 11, borderWidth: 2, borderColor: colors.soft, alignItems: 'center', justifyContent: 'center' }}>
                    <AppText variant="caption" muted>{i + 1}</AppText>
                  </View>}
              <AppText style={{ flex: 1 }} muted={checked}>{item.label}</AppText>
            </Pressable>
          );
        })}
      </Card>
    </Screen>
  );
}
