import { router, Stack, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { AppText, Banner, Button, Card, Chip, ErrorState, Input, Row, Screen, Select, SkeletonList, ToggleRow } from '@/components/ui';
import { spacing } from '@/constants/theme';
import { useQuery, unwrap } from '@/hooks/useQuery';
import { ENTITIES, toDb, type Field } from '@/lib/admin';
import { friendlyError, supabase } from '@/lib/supabase';

export default function EntityEditor() {
  const { entity, id } = useLocalSearchParams<{ entity: string; id: string }>();
  const cfg = ENTITIES[entity];
  const isNew = id === 'new';
  const linksCourses = !!cfg?.extras?.includes('career_courses');

  const [values, setValues] = useState<Record<string, any>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [linked, setLinked] = useState<Set<number>>(new Set());
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const { data, loading, error, reload } = useQuery(async () => {
    const [row, courses, links] = await Promise.all([
      isNew ? null : unwrap<any>(await supabase.from(cfg.table).select('*').eq('id', id).single()),
      linksCourses ? unwrap<any[]>(await supabase.from('courses').select('id, name').order('name')) : [],
      linksCourses && !isNew ? unwrap<any[]>(await supabase.from('career_courses').select('course_id').eq('career_id', id)) : [],
    ]);
    return { row, courses, links };
  }, [entity, id]);

  useEffect(() => {
    if (!data || !cfg) return;
    const init: Record<string, any> = {};
    for (const f of cfg.fields) {
      const v = data.row ? data.row[f.key] : f.default;
      init[f.key] = f.type === 'json' ? JSON.stringify(v ?? {}, null, 2) : f.type === 'number' ? (v ?? '').toString() : v ?? (f.type === 'boolean' ? false : '');
    }
    setValues(init);
    setLinked(new Set(data.links.map((l: any) => l.course_id)));
  }, [data, cfg]);

  if (!cfg) return <Screen edges={[]}><ErrorState message="Unknown section." /></Screen>;
  if (loading) return <Screen edges={[]}><SkeletonList count={4} height={60} /></Screen>;
  if (error) return <Screen edges={[]}><ErrorState message={error} onRetry={reload} /></Screen>;

  const set = (k: string) => (v: any) => setValues((s) => ({ ...s, [k]: v }));

  const validate = () => {
    const e: Record<string, string> = {};
    for (const f of cfg.fields) {
      const raw = values[f.key];
      if (f.required && (raw === '' || raw == null)) { e[f.key] = `${f.label} is required.`; continue; }
      if (raw === '' || raw == null) continue;
      if (f.type === 'number' && isNaN(Number(raw))) e[f.key] = 'Enter a number.';
      if (f.type === 'url' && !/^https?:\/\//.test(raw)) e[f.key] = 'Start with https://';
      let parsed = raw;
      if (f.type === 'json') { try { parsed = JSON.parse(raw); } catch { e[f.key] = 'This is not valid JSON.'; continue; } }
      const custom = f.validate?.(parsed);
      if (custom) e[f.key] = custom;
    }
    setErrors(e);
    return !Object.keys(e).length;
  };

  const save = async () => {
    setMsg(null);
    if (!validate()) return setMsg('Please fix the highlighted fields.');
    setSaving(true);
    try {
      const payload = Object.fromEntries(cfg.fields.map((f) => [f.key, toDb(f, values[f.key])]));
      const res = isNew
        ? await supabase.from(cfg.table).insert(payload).select('id').single()
        : await supabase.from(cfg.table).update(payload).eq('id', id).select('id').single();
      if (res.error) throw res.error;
      const savedId = res.data.id;

      if (linksCourses) {
        const before = new Set<number>(data!.links.map((l: any) => l.course_id));
        const add = [...linked].filter((c) => !before.has(c)).map((course_id) => ({ career_id: savedId, course_id }));
        const remove = [...before].filter((c) => !linked.has(c));
        if (add.length) { const r = await supabase.from('career_courses').insert(add); if (r.error) throw r.error; }
        if (remove.length) { const r = await supabase.from('career_courses').delete().eq('career_id', savedId).in('course_id', remove); if (r.error) throw r.error; }
      }
      router.back();
    } catch (e) {
      setMsg(friendlyError(e));
    } finally {
      setSaving(false);
    }
  };

  const remove = () => Alert.alert(`Delete this ${cfg.singular}?`, 'This cannot be undone.', [
    { text: 'Cancel', style: 'cancel' },
    { text: 'Delete', style: 'destructive', onPress: async () => {
      const { error } = await supabase.from(cfg.table).delete().eq('id', id);
      if (error) setMsg(friendlyError(error)); else router.back();
    } },
  ]);

  return (
    <Screen edges={['bottom']}>
      <Stack.Screen options={{ title: isNew ? `New ${cfg.singular}` : `Edit ${cfg.singular}` }} />
      {msg && <Banner kind="error">{msg}</Banner>}
      <Card>
        {cfg.fields.map((f) => <FieldInput key={f.key} field={f} value={values[f.key]} onChange={set(f.key)} error={errors[f.key]} />)}
      </Card>

      {linksCourses && (
        <Card>
          <AppText variant="subheading">Linked courses</AppText>
          <AppText variant="caption" muted>Tap to link or unlink. Students see these on the career page and in results.</AppText>
          <Row wrap>
            {data!.courses.map((c: any) => (
              <Chip key={c.id} label={c.name} selected={linked.has(c.id)} onPress={() => setLinked((s) => {
                const n = new Set(s); n.has(c.id) ? n.delete(c.id) : n.add(c.id); return n;
              })} />
            ))}
          </Row>
        </Card>
      )}

      <Button title={isNew ? `Create ${cfg.singular}` : 'Save changes'} icon="checkmark-circle" loading={saving} onPress={save} />
      {!isNew && <Button title={`Delete ${cfg.singular}`} kind="ghost" icon="trash" onPress={remove} />}
    </Screen>
  );
}

function FieldInput({ field: f, value, onChange, error }: { field: Field; value: any; onChange: (v: any) => void; error?: string }) {
  switch (f.type) {
    case 'boolean':
      return <ToggleRow label={f.label} value={!!value} onChange={onChange} hint={f.hint} />;
    case 'select':
      return <Select label={f.label + (f.required ? ' *' : '')} value={value} options={f.options!} onChange={onChange} error={error} />;
    case 'json':
    case 'multiline':
      return (
        <View style={{ gap: spacing.xs }}>
          <Input label={f.label + (f.required ? ' *' : '')} value={value ?? ''} onChangeText={onChange} multiline error={error} hint={f.hint}
            placeholder={f.placeholder} autoCapitalize={f.type === 'json' ? 'none' : 'sentences'} autoCorrect={f.type !== 'json'}
            style={[{ minHeight: f.type === 'json' ? 160 : 110, textAlignVertical: 'top', paddingTop: 12 }, f.type === 'json' && { fontFamily: 'monospace', fontSize: 14 }]} />
        </View>
      );
    default:
      return (
        <Input label={f.label + (f.required ? ' *' : '')} value={value ?? ''} onChangeText={onChange} error={error} hint={f.hint}
          placeholder={f.placeholder}
          keyboardType={f.type === 'number' ? 'number-pad' : f.type === 'url' ? 'url' : f.type === 'date' ? 'numbers-and-punctuation' : 'default'}
          autoCapitalize={f.type === 'url' || f.key === 'slug' ? 'none' : f.key === 'riasec_code' ? 'characters' : 'sentences'} />
      );
  }
}
