import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Badge, Banner, Card, Chip, Divider, EmptyState, ErrorState, Input, ListRow, Row, Screen, SkeletonList } from '@/components/ui';
import { useQuery, unwrap } from '@/hooks/useQuery';
import { supabase } from '@/lib/supabase';

const ROLES = ['all', 'student', 'parent', 'counsellor', 'admin'] as const;
const ROLE_ICON = { student: 'school', parent: 'people', counsellor: 'ribbon', admin: 'shield-checkmark' } as const;

export default function AdminUsers() {
  const [q, setQ] = useState('');
  const [search, setSearch] = useState('');
  const [role, setRole] = useState<(typeof ROLES)[number]>('all');

  useEffect(() => { const t = setTimeout(() => setSearch(q.trim()), 350); return () => clearTimeout(t); }, [q]);

  const { data, loading, error, reload } = useQuery(async () =>
    unwrap<any[]>(await supabase.rpc('admin_users', { search: search || null })), [search]);

  const rows = (data ?? []).filter((u) => role === 'all' || u.role === role);
  const missingFn = error?.includes('admin_users');

  return (
    <Screen edges={[]} onRefresh={reload}>
      <Input label="Search" value={q} onChangeText={setQ} placeholder="Name, email or phone" autoCapitalize="none" />
      <Row wrap>{ROLES.map((r) => <Chip key={r} label={r[0].toUpperCase() + r.slice(1)} selected={role === r} onPress={() => setRole(r)} />)}</Row>
      {loading ? <SkeletonList /> : missingFn ? (
        <Banner kind="warning">Run the migration supabase/migrations/20261223000001_admin_tools.sql in the Supabase SQL Editor to enable user management.</Banner>
      ) : error ? <ErrorState message={error} onRetry={reload} /> : !rows.length ? (
        <EmptyState emoji="🔍" title="No users found" />
      ) : (
        <Card>
          {rows.map((u, i) => (
            <React.Fragment key={u.id}>
              {i > 0 && <Divider />}
              <ListRow icon={ROLE_ICON[u.role as keyof typeof ROLE_ICON]} title={u.full_name || u.email || u.phone || 'Unnamed'}
                subtitle={[u.email ?? u.phone, u.class_level, u.state].filter(Boolean).join(' · ')}
                right={<Badge label={u.plan} tone={u.plan === 'explorer' ? 'muted' : 'accent'} />}
                onPress={() => router.push({ pathname: '/admin/user/[id]', params: { id: u.id } })} />
            </React.Fragment>
          ))}
        </Card>
      )}
    </Screen>
  );
}
