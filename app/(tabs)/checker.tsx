import Ionicons from '@expo/vector-icons/Ionicons';
import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { UpgradePrompt } from '@/components/PremiumGate';
import { AppText, Banner, Button, Card, ErrorState, Hero, Input, Row, Screen, SectionHeader, Select, SkeletonList } from '@/components/ui';
import { FREE_CHECKER_LIMIT, OLEVEL_GRADES, OLEVEL_SUBJECTS, type OlevelGrade } from '@/constants/data';
import { MIN_TOUCH, spacing } from '@/constants/theme';
import { usePlan } from '@/hooks/usePlan';
import { useQuery } from '@/hooks/useQuery';
import { useTheme } from '@/hooks/useTheme';
import { BAND_INFO, checkOlevel, groupByBand, type Band, type OlevelCheck, type OlevelEntry } from '@/lib/admission';
import { countChecks, getCareers, getCourses, getUniversitiesForCourse, markChecklist } from '@/lib/api';
import { friendlyError, supabase } from '@/lib/supabase';
import { useAuth } from '@/stores/auth';
import type { Course } from '@/types';

interface Result {
  course: Course;
  score: number;
  olevel: OlevelCheck;
  groups: ReturnType<typeof groupByBand>;
  unverified: boolean;
  backups: { course: Course; avgCutoff: number }[];
}

const avg = (xs: number[]) => (xs.length ? Math.round(xs.reduce((a, b) => a + b, 0) / xs.length) : 0);

export default function Checker() {
  const { colors } = useTheme();
  const { session, profile, refreshProfile } = useAuth();
  const { isPremium } = usePlan();
  const uid = session!.user.id;

  const base = useQuery(async () => {
    const [courses, careers, used] = await Promise.all([getCourses(), getCareers(), countChecks(uid)]);
    return { courses, careers, used };
  }, [uid]);

  const [courseId, setCourseId] = useState<string>('');
  const [jamb, setJamb] = useState('');
  const [entries, setEntries] = useState<OlevelEntry[]>([
    { subject: 'English Language', grade: 'C6' },
    { subject: 'Mathematics', grade: 'C6' },
  ]);
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (base.loading) return <Screen><AppText variant="title">Admission checker</AppText><SkeletonList count={3} /></Screen>;
  if (base.error || !base.data) return <Screen><ErrorState message={base.error ?? 'Error'} onRetry={base.reload} /></Screen>;

  const { courses, careers, used } = base.data;
  const outOfFree = !isPremium && used >= FREE_CHECKER_LIMIT;

  const updateEntry = (i: number, patch: Partial<OlevelEntry>) =>
    setEntries((es) => es.map((e, j) => (j === i ? { ...e, ...patch } : e)));

  const run = async () => {
    setError(null);
    const score = Number(jamb);
    const course = courses.find((c) => String(c.id) === courseId);
    if (!course) return setError('Choose a course.');
    if (!jamb || !Number.isInteger(score) || score < 0 || score > 400) return setError('Enter a JAMB score between 0 and 400.');
    const subjects = entries.map((e) => e.subject);
    if (new Set(subjects).size !== subjects.length) return setError('Each O\'level subject should appear only once.');

    setLoading(true);
    try {
      const rows = await getUniversitiesForCourse(course.id);
      const olevel = checkOlevel(entries, course.olevel_requirements);
      const groups = groupByBand(score, rows);
      const myAvg = avg(rows.map((r) => r.cutoff_mark));

      // Back-ups: courses of careers in the same RIASEC cluster (same lead letter), with lower average cut-offs.
      const leads = new Set(careers.filter((c) => c.courses?.some((x) => x.id === course.id)).map((c) => c.riasec_code[0]));
      const candidates = new Map<number, Course>();
      careers.filter((c) => leads.has(c.riasec_code[0])).forEach((c) => c.courses?.forEach((x) => x.id !== course.id && candidates.set(x.id, x)));
      let backups: Result['backups'] = [];
      if (candidates.size) {
        const { data: cut } = await supabase.from('university_courses').select('course_id, cutoff_mark').in('course_id', [...candidates.keys()]);
        backups = [...candidates.values()]
          .map((c) => ({ course: c, avgCutoff: avg((cut ?? []).filter((r) => r.course_id === c.id).map((r) => r.cutoff_mark)) }))
          .filter((b) => b.avgCutoff > 0 && b.avgCutoff < myAvg)
          .sort((a, b) => a.avgCutoff - b.avgCutoff)
          .slice(0, 4);
      }

      const res: Result = { course, score, olevel, groups, unverified: rows.some((r) => !r.is_verified), backups };
      setResult(res);

      await supabase.from('admission_checks').insert({
        user_id: uid, course_id: course.id, jamb_score: score, olevel: entries,
        result: {
          olevel_ok: olevel.ok, missing: olevel.missingRequired,
          safe: groups.safe.map((g) => g.university.name), possible: groups.possible.map((g) => g.university.name),
          reach: groups.reach.map((g) => g.university.name), backups: backups.map((b) => b.course.name),
        },
      });
      await markChecklist(uid, profile?.checklist ?? null, { checked_admission: true });
      refreshProfile();
      base.setData({ ...base.data!, used: used + 1 });
    } catch (e) {
      setError(friendlyError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen header={<Hero eyebrow="Admission checker" title="Check your chances" subtitle="Your JAMB score + O'level results vs. university cut-offs." />}>

      {outOfFree && !result ? (
        <UpgradePrompt feature="Unlimited admission checks" message="You've used your free check. Upgrade to check as many courses and scores as you like." />
      ) : (
        <>
          <Card>
          {!isPremium && <Banner>Free plan: {Math.max(0, FREE_CHECKER_LIMIT - used)} free check left.</Banner>}
          <Select label="Course" value={courseId} onChange={setCourseId}
            options={courses.map((c) => ({ label: c.name, value: String(c.id) }))} placeholder="Choose a course" />
          {courseId && <AppText variant="caption" muted>JAMB subjects: {courses.find((c) => String(c.id) === courseId)?.jamb_subjects}</AppText>}
          <Input label="JAMB score (expected or actual)" value={jamb} onChangeText={(t) => setJamb(t.replace(/\D/g, '').slice(0, 3))}
            keyboardType="number-pad" placeholder="e.g. 245" hint="Out of 400" />
          </Card>

          <SectionHeader title={`O'level results (${entries.length}/9)`} />
          <Card>
          {entries.map((e, i) => (
            <Row key={i} gap={spacing.sm} style={{ alignItems: 'flex-end' }}>
              <View style={{ flex: 2 }}>
                <Select label={`Subject ${i + 1}`} value={e.subject} options={OLEVEL_SUBJECTS} onChange={(s) => updateEntry(i, { subject: s })} />
              </View>
              <View style={{ flex: 1 }}>
                <Select label="Grade" value={e.grade} options={OLEVEL_GRADES} onChange={(g) => updateEntry(i, { grade: g as OlevelGrade })} />
              </View>
              <Pressable accessibilityRole="button" accessibilityLabel={`Remove subject ${i + 1}`} onPress={() => setEntries((es) => es.filter((_, j) => j !== i))}
                style={{ width: MIN_TOUCH, height: 50, alignItems: 'center', justifyContent: 'center' }}>
                <Ionicons name="close-circle" size={26} color={colors.textMuted} />
              </Pressable>
            </Row>
          ))}
          {entries.length < 9 && (
            <Button title="+ Add subject" kind="outline" onPress={() => {
              const next = OLEVEL_SUBJECTS.find((s) => !entries.some((e) => e.subject === s)) ?? OLEVEL_SUBJECTS[0];
              setEntries((es) => [...es, { subject: next, grade: 'C6' }]);
            }} />
          )}
          </Card>
          {error && <Banner kind="error">{error}</Banner>}
          <Button icon="analytics" title={outOfFree ? 'Upgrade to check again' : 'Check my chances'} loading={loading} disabled={outOfFree} onPress={run} />
        </>
      )}

      {result && <ResultView r={result} />}
    </Screen>
  );
}

function ResultView({ r }: { r: Result }) {
  const { colors } = useTheme();
  const bandColor: Record<Band, string> = { safe: colors.success, possible: colors.warning, reach: colors.danger };
  return (
    <View style={{ gap: spacing.md }}>
      <AppText variant="heading">Results for {r.course.name}</AppText>

      <Card>
        <AppText variant="subheading">{r.olevel.ok ? '✅ O\'level requirements met' : '⚠️ O\'level requirements not yet met'}</AppText>
        <AppText muted>{r.olevel.creditCount} credit(s) — {r.olevel.minCredits} needed in total.</AppText>
        {r.olevel.missingRequired.length > 0 && <AppText>Missing credit in: <AppText variant="label">{r.olevel.missingRequired.join(', ')}</AppText></AppText>}
        {r.olevel.anyOfNeeded > 0 && <AppText>Also need {r.olevel.anyOfNeeded} more credit(s) from: {r.olevel.anyOfOptions.join(', ')}</AppText>}
      </Card>

      {(['safe', 'possible', 'reach'] as Band[]).map((b) => (
        <Card key={b} style={{ borderLeftWidth: 5, borderLeftColor: bandColor[b] }}>
          <AppText variant="subheading" color={bandColor[b]}>{BAND_INFO[b].label} ({r.groups[b].length})</AppText>
          <AppText variant="caption" muted>{BAND_INFO[b].hint}</AppText>
          {r.groups[b].length === 0 ? <AppText muted>None</AppText> : r.groups[b].map((g) => (
            <Row key={g.university.id} style={{ justifyContent: 'space-between' }}>
              <AppText style={{ flex: 1 }}>{g.university.name} <AppText variant="caption" muted>({g.university.type})</AppText></AppText>
              <AppText variant="label">{g.cutoff}</AppText>
            </Row>
          ))}
        </Card>
      ))}

      {r.backups.length > 0 && (
        <Card>
          <AppText variant="subheading">💡 Back-up courses to consider</AppText>
          <AppText variant="caption" muted>Related courses in the same career family with lower average cut-offs.</AppText>
          {r.backups.map((b) => (
            <View key={b.course.id}>
              <AppText variant="label">{b.course.name} · avg cut-off ~{b.avgCutoff}</AppText>
              <AppText variant="caption" muted>JAMB: {b.course.jamb_subjects}</AppText>
            </View>
          ))}
        </Card>
      )}

      <Banner kind="warning">
        Cut-off marks change every year and differ by department. Your final admission also depends on Post-UTME/screening scores,
        O'level grades and catchment/merit quotas. {r.unverified ? 'Some cut-offs shown are estimates, not official figures. ' : ''}
        Always confirm on JAMB CAPS and the university's website.
      </Banner>
    </View>
  );
}
