import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, Share } from 'react-native';
import { AppText, Banner, Button, Card, Input, Row, Screen, Select } from '@/components/ui';
import { CLASS_LEVELS, NIGERIAN_STATES, PLANS } from '@/constants/data';
import { useQuery, unwrap } from '@/hooks/useQuery';
import { usePlan } from '@/hooks/usePlan';
import { useTheme } from '@/hooks/useTheme';
import { friendlyError, supabase } from '@/lib/supabase';
import { useAuth } from '@/stores/auth';
import type { ClassLevel } from '@/types';

export default function Profile() {
  const { colors } = useTheme();
  const { profile, session, updateProfile, signOut } = useAuth();
  const { plan } = usePlan();
  const [name, setName] = useState(profile?.full_name ?? '');
  const [classLevel, setClassLevel] = useState<string>(profile?.class_level ?? '');
  const [state, setState] = useState<string>(profile?.state ?? '');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);
  const isStudent = profile?.role === 'student';

  // Pending parent-link requests (students approve them here)
  const links = useQuery(async () => {
    if (!isStudent) return [];
    return unwrap<any[]>(await supabase.from('parent_links').select('parent_id, status, parent:profiles!parent_links_parent_id_fkey(full_name)')
      .eq('student_id', session!.user.id));
  }, [isStudent]);

  const save = async () => {
    setSaving(true); setMsg(null);
    try {
      await updateProfile({ full_name: name.trim(), class_level: (classLevel || null) as ClassLevel | null, state: state || null });
      setMsg({ kind: 'success', text: 'Profile saved.' });
    } catch (e) { setMsg({ kind: 'error', text: friendlyError(e) }); } finally { setSaving(false); }
  };

  const setLink = async (parentId: string, status: 'active' | 'revoked') => {
    const { error } = await supabase.from('parent_links').update({ status }).eq('parent_id', parentId).eq('student_id', session!.user.id);
    if (error) Alert.alert('Error', friendlyError(error)); else links.reload();
  };

  const planName = PLANS.find((p) => p.id === plan)?.name ?? plan;

  return (
    <Screen>
      <AppText variant="title">Profile</AppText>
      <Card>
        <Row style={{ justifyContent: 'space-between' }}>
          <AppText variant="subheading">Plan: {planName}</AppText>
          {plan === 'explorer' && <Button title="Upgrade" kind="accent" compact onPress={() => router.push('/plans')} />}
        </Row>
        {profile?.plan_expires_at && <AppText variant="caption" muted>Renews/expires {new Date(profile.plan_expires_at).toDateString()}</AppText>}
      </Card>

      {msg && <Banner kind={msg.kind}>{msg.text}</Banner>}
      <Input label="Full name" value={name} onChangeText={setName} />
      {isStudent && <Select label="Class" value={classLevel} options={CLASS_LEVELS} onChange={setClassLevel} />}
      <Select label="State" value={state} options={NIGERIAN_STATES} onChange={setState} />
      <Button title="Save changes" onPress={save} loading={saving} />

      {isStudent && profile?.link_code && (
        <Card>
          <AppText variant="subheading">Parent link code</AppText>
          <AppText muted>Give this code to your parent so they can follow your progress.</AppText>
          <AppText variant="title" color={colors.primary} selectable accessibilityLabel={`Code ${profile.link_code.split('').join(' ')}`}>{profile.link_code}</AppText>
          <Button title="Share code" kind="outline" onPress={() => Share.share({ message: `My Akadah Compass link code is ${profile.link_code}` })} />
        </Card>
      )}

      {isStudent && (links.data ?? []).length > 0 && (
        <Card>
          <AppText variant="subheading">Linked parents</AppText>
          {links.data!.map((l) => (
            <Row key={l.parent_id} style={{ justifyContent: 'space-between' }} wrap>
              <AppText style={{ flex: 1 }}>{l.parent?.full_name ?? 'Parent'} · {l.status}</AppText>
              {l.status === 'pending' && <Button title="Approve" compact onPress={() => setLink(l.parent_id, 'active')} />}
              {l.status !== 'revoked' && <Button title="Remove" kind="ghost" compact onPress={() => setLink(l.parent_id, 'revoked')} />}
            </Row>
          ))}
        </Card>
      )}

      {isStudent && <Button title="Quiz history" kind="outline" onPress={() => router.push('/quiz/history')} />}
      <Button title="Admission calendar" kind="outline" onPress={() => router.push('/calendar')} />
      <Button title="Delete my account" kind="ghost" onPress={() => router.push('/delete-account')}
        accessibilityHint="Opens a screen to permanently delete your account and data" />
      <Button title="Log out" kind="danger" onPress={() => Alert.alert('Log out?', '', [{ text: 'Cancel', style: 'cancel' }, { text: 'Log out', style: 'destructive', onPress: signOut }])} />
    </Screen>
  );
}
