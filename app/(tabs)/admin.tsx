import { Redirect, router } from 'expo-router';
import React from 'react';
import { AppText, Badge, Card, Divider, ErrorState, Hero, ListRow, Row, Screen, SectionHeader, SkeletonList, StatCard } from '@/components/ui';
import { spacing } from '@/constants/theme';
import { useQuery } from '@/hooks/useQuery';
import { useTheme } from '@/hooks/useTheme';
import { ENTITIES } from '@/lib/admin';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/stores/auth';

async function count(table: string, filter?: (q: any) => any) {
  let q = supabase.from(table).select('*', { count: 'exact', head: true });
  if (filter) q = filter(q);
  const { count: c, error } = await q;
  if (error) throw error;
  return c ?? 0;
}

export default function AdminDashboard() {
  const { colors } = useTheme();
  const isAdmin = useAuth((s) => s.profile?.role === 'admin');

  const { data, loading, error, reload } = useQuery(async () => {
    const [students, parents, attempts, checks, pendingBookings, unverified, payments] = await Promise.all([
      count('profiles', (q) => q.eq('role', 'student')),
      count('profiles', (q) => q.eq('role', 'parent')),
      count('quiz_attempts'),
      count('admission_checks'),
      count('mentor_bookings', (q) => q.eq('status', 'pending')),
      count('university_courses', (q) => q.eq('is_verified', false)),
      supabase.from('payments').select('amount, plan, status, created_at, reference').order('created_at', { ascending: false }).limit(50),
    ]);
    if (payments.error) throw payments.error;
    const ok = (payments.data ?? []).filter((p) => p.status === 'success');
    return { students, parents, attempts, checks, pendingBookings, unverified, revenue: ok.reduce((a, p) => a + p.amount, 0), recent: (payments.data ?? []).slice(0, 5) };
  }, [isAdmin]);

  if (!isAdmin) return <Redirect href="/" />;

  return (
    <Screen onRefresh={reload} header={<Hero eyebrow="Admin" title="Control centre" subtitle="Manage content, users and data quality." />}>
      {loading ? <SkeletonList count={3} /> : error ? <Card><ErrorState message={error} onRetry={reload} /></Card> : data && (
        <>
          <Row gap={spacing.md} wrap>
            <StatCard label="Students" value={data.students} icon="school" />
            <StatCard label="Parents" value={data.parents} icon="people" color="#B0388F" />
          </Row>
          <Row gap={spacing.md} wrap>
            <StatCard label="Quizzes taken" value={data.attempts} icon="sparkles" color="#14866D" />
            <StatCard label="Admission checks" value={data.checks} icon="analytics" color="#9A5B00" />
          </Row>
          <Row gap={spacing.md} wrap>
            <StatCard label="Revenue (last 50 txns)" value={`₦${data.revenue.toLocaleString()}`} icon="cash" color={colors.accent} />
            <StatCard label="Pending bookings" value={data.pendingBookings} icon="time" color="#5A5F8F" />
          </Row>

          {data.unverified > 0 && (
            <Card onPress={() => router.push('/admin/cutoffs')} style={{ borderLeftWidth: 4, borderLeftColor: colors.warning }}
              accessibilityLabel={`${data.unverified} unverified cut-off marks. Review`}>
              <ListRow icon="warning" iconColor={colors.warning} title={`${data.unverified} cut-off marks not verified`}
                subtitle="Students see these as estimates. Review and verify them before launch." />
            </Card>
          )}

          <SectionHeader title="Manage" />
          <Card>
            <ListRow icon="person" title="Users" subtitle="Roles, plans and schools" onPress={() => router.push('/admin/users')} />
            <Divider />
            <ListRow icon="stats-chart" iconColor="#14866D" title="Cut-off marks" subtitle="Edit and verify per course" onPress={() => router.push('/admin/cutoffs')} />
            {Object.values(ENTITIES).map((e) => (
              <React.Fragment key={e.key}>
                <Divider />
                <ListRow icon={e.icon} iconColor={e.color} title={e.title} subtitle={`Add, edit or remove ${e.title.toLowerCase()}`}
                  onPress={() => router.push({ pathname: '/admin/[entity]', params: { entity: e.key } })} />
              </React.Fragment>
            ))}
          </Card>

          <SectionHeader title="Recent payments" />
          <Card>
            {!data.recent.length ? <AppText muted>No payments yet.</AppText> : data.recent.map((p, i) => (
              <React.Fragment key={p.reference}>
                {i > 0 && <Divider />}
                <ListRow title={`₦${p.amount.toLocaleString()} · ${p.plan}`} subtitle={new Date(p.created_at).toLocaleString()}
                  right={<Badge label={p.status} tone={p.status === 'success' ? 'success' : p.status === 'pending' ? 'warning' : 'danger'} />} />
              </React.Fragment>
            ))}
          </Card>
        </>
      )}
    </Screen>
  );
}
