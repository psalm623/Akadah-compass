import { router } from 'expo-router';
import { useState } from 'react';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Alert, Pressable, Share, View } from 'react-native';
import { elevation } from '@/constants/theme';
import { AppText, Badge, Banner, Button, Card, Divider, GradientCard, Hero, Input, ListRow, Row, Screen, SectionHeader, Select } from '@/components/ui';
import { CLASS_LEVELS, NIGERIAN_STATES, PLANS } from '@/constants/data';
import { useQuery, unwrap } from '@/hooks/useQuery';
import { usePlan } from '@/hooks/usePlan';
import { useTheme } from '@/hooks/useTheme';
import { friendlyError, supabase } from '@/lib/supabase';
import { useAuth } from '@/stores/auth';
import { useSettings, type ThemePreference } from '@/stores/settings';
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
    <Screen header={
      <Hero eyebrow={profile?.role ? profile.role[0].toUpperCase() + profile.role.slice(1) : 'Profile'} title={profile?.full_name ?? 'Your profile'}
        subtitle={session?.user.email ?? session?.user.phone ?? undefined}
        right={<View style={{ width: 64, height: 64, borderRadius: 24, backgroundColor: colors.glass, alignItems: 'center', justifyContent: 'center' }}>
          <AppText variant="title" color="#fff">{(profile?.full_name ?? '?')[0].toUpperCase()}</AppText></View>} />
    }>
      {plan === 'explorer' ? (
        <GradientCard warm onPress={() => router.push('/plans')} accessibilityLabel="Upgrade to Premium">
          <Row style={{ justifyContent: 'space-between' }}>
            <View style={{ flex: 1 }}>
              <AppText variant="subheading" color="#14163A">You're on Explorer</AppText>
              <AppText variant="caption" color="#14163A">Unlock all matches, unlimited checks & your PDF report.</AppText>
            </View>
            <Badge label="Upgrade →" tone="primary" />
          </Row>
        </GradientCard>
      ) : (
        <Card>
          <Row style={{ justifyContent: 'space-between' }}>
            <AppText variant="subheading">{planName} plan</AppText>
            <Badge label="★ Active" tone="accent" />
          </Row>
          {profile?.plan_expires_at && <AppText variant="caption" muted>Renews/expires {new Date(profile.plan_expires_at).toDateString()}</AppText>}
        </Card>
      )}

      <SectionHeader title="Your details" />
      <Card>

      {msg && <Banner kind={msg.kind}>{msg.text}</Banner>}
      <Input label="Full name" value={name} onChangeText={setName} />
      {isStudent && <Select label="Class" value={classLevel} options={CLASS_LEVELS} onChange={setClassLevel} />}
      <Select label="State" value={state} options={NIGERIAN_STATES} onChange={setState} />
      <Button title="Save changes" icon="checkmark-circle" onPress={save} loading={saving} />
      </Card>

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

      <SectionHeader title="Appearance" />
      <AppearancePicker />

      <SectionHeader title="More" />
      <Card>
        {isStudent && <><ListRow icon="time" title="Quiz history" onPress={() => router.push('/quiz/history')} /><Divider /></>}
        <ListRow icon="calendar" iconColor={colors.accent} title="Admission calendar" onPress={() => router.push('/calendar')} />
        <Divider />
        <ListRow icon="diamond" iconColor="#B0388F" title="Plans & billing" onPress={() => router.push('/plans')} />
        <Divider />
        <ListRow icon="trash" iconColor={colors.danger} title="Delete my account" subtitle="Permanently remove your data"
          onPress={() => router.push('/delete-account')} />
      </Card>
      <Button title="Log out" kind="danger" onPress={() => Alert.alert('Log out?', '', [{ text: 'Cancel', style: 'cancel' }, { text: 'Log out', style: 'destructive', onPress: signOut }])} />
    </Screen>
  );
}

const THEME_OPTIONS: { value: ThemePreference; label: string; icon: 'phone-portrait' | 'sunny' | 'moon' }[] = [
  { value: 'system', label: 'System', icon: 'phone-portrait' },
  { value: 'light', label: 'Light', icon: 'sunny' },
  { value: 'dark', label: 'Dark', icon: 'moon' },
];

function AppearancePicker() {
  const { colors } = useTheme();
  const { theme, setTheme } = useSettings();
  return (
    <Card>
      <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', gap: 8, padding: 4, borderRadius: 18, backgroundColor: colors.background }}>
        {THEME_OPTIONS.map((o) => {
          const active = theme === o.value;
          return (
            <Pressable key={o.value} onPress={() => setTheme(o.value)} accessibilityRole="radio"
              accessibilityState={{ checked: active }} accessibilityLabel={`${o.label} theme`}
              style={{ flex: 1, minHeight: 64, borderRadius: 14, alignItems: 'center', justifyContent: 'center', gap: 4,
                backgroundColor: active ? colors.surface : 'transparent',
                ...(active ? elevation(colors.shadow, 1) : null) }}>
              <Ionicons name={active ? o.icon : (`${o.icon}-outline` as any)} size={22} color={active ? colors.primary : colors.textMuted} />
              <AppText variant="label" color={active ? colors.primary : colors.textMuted}>{o.label}</AppText>
            </Pressable>
          );
        })}
      </View>
      <AppText variant="caption" muted>
        {theme === 'system' ? 'Follows your phone’s light or dark setting.' : `Always ${theme}, whatever your phone is set to.`}
      </AppText>
    </Card>
  );
}
