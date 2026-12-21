import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { AppText, Banner, Button, Card, ErrorState, Input, ListRow, Screen, Select, SkeletonList } from '@/components/ui';
import { CLASS_LEVELS } from '@/constants/data';
import { useQuery, unwrap } from '@/hooks/useQuery';
import { friendlyError, supabase } from '@/lib/supabase';
import { useAuth } from '@/stores/auth';

const ROLE_OPTS = ['student', 'parent', 'counsellor', 'admin'].map((v) => ({ label: v, value: v }));
const PLAN_OPTS = ['explorer', 'premium', 'parent_plus', 'school'].map((v) => ({ label: v, value: v }));

export default function AdminUser() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const me = useAuth((s) => s.session!.user.id);
  const { data, loading, error, reload } = useQuery(async () => {
    const [users, schools, counts] = await Promise.all([
      unwrap<any[]>(await supabase.rpc('admin_users', { search: null })),
      unwrap<any[]>(await supabase.from('schools').select('id, name').order('name')),
      supabase.from('quiz_attempts').select('id', { count: 'exact', head: true }).eq('user_id', id),
    ]);
    return { user: users.find((u) => u.id === id), schools, attempts: counts.count ?? 0 };
  }, [id]);

  const [form, setForm] = useState({ role: '', plan: '', expires: '', class_level: '', school_id: '' });
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    const u = data?.user;
    if (u) setForm({ role: u.role, plan: u.plan, expires: u.plan_expires_at?.slice(0, 10) ?? '', class_level: u.class_level ?? '', school_id: u.school_id ?? '' });
  }, [data]);

  if (loading) return <Screen edges={[]}><SkeletonList count={3} /></Screen>;
  if (error || !data?.user) return <Screen edges={[]}><ErrorState message={error ?? 'User not found'} onRetry={reload} /></Screen>;
  const u = data.user;
  const isSelf = id === me;

  const save = async () => {
    if (form.expires && isNaN(Date.parse(form.expires))) return setMsg({ kind: 'error', text: 'Expiry must be YYYY-MM-DD or empty.' });
    if (isSelf && form.role !== 'admin') return setMsg({ kind: 'error', text: "You can't remove your own admin role." });
    setBusy(true); setMsg(null);
    try {
      const { error } = await supabase.from('profiles').update({
        role: form.role, plan: form.plan,
        plan_expires_at: form.expires ? new Date(form.expires + 'T23:59:59').toISOString() : null,
        class_level: form.class_level || null, school_id: form.school_id || null,
      }).eq('id', id);
      if (error) throw error;
      setMsg({ kind: 'success', text: 'Saved.' });
      reload();
    } catch (e) { setMsg({ kind: 'error', text: friendlyError(e) }); } finally { setBusy(false); }
  };

  return (
    <Screen edges={['bottom']}>
      <Card>
        <AppText variant="heading">{u.full_name || 'Unnamed user'}</AppText>
        <ListRow icon="mail" title={u.email ?? '—'} subtitle="Email" />
        {u.phone && <ListRow icon="call" title={u.phone} subtitle="Phone" />}
        <ListRow icon="location" title={u.state ?? '—'} subtitle="State" />
        <ListRow icon="sparkles" title={`${data.attempts} quiz attempt(s)`} subtitle={`Joined ${new Date(u.created_at).toDateString()}`} />
        <ListRow icon="time" title={u.last_sign_in_at ? new Date(u.last_sign_in_at).toLocaleString() : 'Never'} subtitle="Last sign-in" />
      </Card>
      {msg && <Banner kind={msg.kind}>{msg.text}</Banner>}
      <Card>
        <Select label="Role" value={form.role} options={ROLE_OPTS} onChange={(role) => setForm((f) => ({ ...f, role }))} />
        {form.role === 'admin' && u.role !== 'admin' && <Banner kind="warning">Admins can read and change all data. Only promote people you trust.</Banner>}
        <Select label="Plan" value={form.plan} options={PLAN_OPTS} onChange={(plan) => setForm((f) => ({ ...f, plan }))} />
        <Input label="Plan expires" value={form.expires} onChangeText={(expires) => setForm((f) => ({ ...f, expires }))}
          placeholder="YYYY-MM-DD (empty = never)" keyboardType="numbers-and-punctuation" />
        {form.role === 'student' && <Select label="Class" value={form.class_level} options={CLASS_LEVELS} onChange={(class_level) => setForm((f) => ({ ...f, class_level }))} />}
        {(form.role === 'student' || form.role === 'counsellor') && (
          <Select label="School" value={form.school_id} placeholder="No school"
            options={[{ label: 'No school', value: '' }, ...data.schools.map((s) => ({ label: s.name, value: s.id }))]}
            onChange={(school_id) => setForm((f) => ({ ...f, school_id }))} />
        )}
      </Card>
      <Button title="Save changes" icon="checkmark-circle" loading={busy} onPress={save} />
      <Button title="Back to users" kind="ghost" onPress={() => router.back()} />
    </Screen>
  );
}
