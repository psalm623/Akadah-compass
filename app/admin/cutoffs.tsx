import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { AppText, Badge, Banner, Button, Card, Divider, ErrorState, Input, Row, Screen, Select, SkeletonList, ToggleRow } from '@/components/ui';
import { spacing } from '@/constants/theme';
import { useQuery, unwrap } from '@/hooks/useQuery';
import { friendlyError, supabase } from '@/lib/supabase';

type Draft = { cutoff: string; verified: boolean; dirty: boolean };

export default function AdminCutoffs() {
  const [courseId, setCourseId] = useState('');
  const [year, setYear] = useState(String(new Date().getFullYear()));
  const [drafts, setDrafts] = useState<Record<number, Draft>>({});
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: 'success' | 'error'; text: string } | null>(null);

  const base = useQuery(async () => {
    const [courses, unis] = await Promise.all([
      unwrap<any[]>(await supabase.from('courses').select('id, name').order('name')),
      unwrap<any[]>(await supabase.from('universities').select('id, name, type').order('name')),
    ]);
    return { courses, unis };
  });

  const rows = useQuery(async () => !courseId ? [] :
    unwrap<any[]>(await supabase.from('university_courses').select('*').eq('course_id', courseId).order('year', { ascending: false })), [courseId]);

  useEffect(() => {
    if (!base.data || !rows.data) return;
    const d: Record<number, Draft> = {};
    for (const u of base.data.unis) {
      const r = rows.data.find((x) => x.university_id === u.id && String(x.year) === year)
        ?? rows.data.find((x) => x.university_id === u.id);
      d[u.id] = { cutoff: r ? String(r.cutoff_mark) : '', verified: !!r?.is_verified && String(r?.year) === year, dirty: false };
    }
    setDrafts(d);
  }, [rows.data, base.data, year]);

  if (base.loading) return <Screen edges={[]}><SkeletonList /></Screen>;
  if (base.error) return <Screen edges={[]}><ErrorState message={base.error} onRetry={base.reload} /></Screen>;

  const edit = (uid: number, patch: Partial<Draft>) => setDrafts((d) => ({ ...d, [uid]: { ...d[uid], ...patch, dirty: true } }));
  const dirty = Object.entries(drafts).filter(([, d]) => d.dirty);

  const save = async () => {
    setMsg(null);
    const y = Number(year);
    if (!Number.isInteger(y) || y < 2000 || y > 2100) return setMsg({ kind: 'error', text: 'Enter a valid year.' });
    const upserts = [], deletes: number[] = [];
    for (const [uid, d] of dirty) {
      if (d.cutoff === '') { deletes.push(Number(uid)); continue; }
      const n = Number(d.cutoff);
      if (!Number.isInteger(n) || n < 0 || n > 400) return setMsg({ kind: 'error', text: 'Cut-offs must be whole numbers from 0 to 400.' });
      upserts.push({ university_id: Number(uid), course_id: Number(courseId), year: y, cutoff_mark: n, is_verified: d.verified });
    }
    setBusy(true);
    try {
      if (upserts.length) { const r = await supabase.from('university_courses').upsert(upserts, { onConflict: 'university_id,course_id,year' }); if (r.error) throw r.error; }
      if (deletes.length) { const r = await supabase.from('university_courses').delete().eq('course_id', courseId).eq('year', y).in('university_id', deletes); if (r.error) throw r.error; }
      setMsg({ kind: 'success', text: `Saved ${upserts.length + deletes.length} change(s) for ${y}.` });
      rows.reload();
    } catch (e) { setMsg({ kind: 'error', text: friendlyError(e) }); } finally { setBusy(false); }
  };

  return (
    <Screen edges={['bottom']}>
      <AppText muted>Pick a course, then edit each university's cut-off for the year. Turn on "Verified" only for official figures. Students see unverified marks as estimates.</AppText>
      <Card>
        <Select label="Course" value={courseId} placeholder="Choose a course" onChange={setCourseId}
          options={base.data!.courses.map((c) => ({ label: c.name, value: String(c.id) }))} />
        <Input label="Year" value={year} onChangeText={setYear} keyboardType="number-pad" maxLength={4} />
      </Card>
      {msg && <Banner kind={msg.kind}>{msg.text}</Banner>}
      {courseId && (rows.loading ? <SkeletonList /> : rows.error ? <ErrorState message={rows.error} onRetry={rows.reload} /> : (
        <Card>
          {base.data!.unis.map((u, i) => {
            const d = drafts[u.id] ?? { cutoff: '', verified: false, dirty: false };
            return (
              <React.Fragment key={u.id}>
                {i > 0 && <Divider />}
                <View style={{ gap: spacing.xs, paddingVertical: spacing.xs }}>
                  <Row style={{ justifyContent: 'space-between' }}>
                    <AppText variant="label" style={{ flex: 1 }}>{u.name}</AppText>
                    {d.dirty ? <Badge label="edited" tone="accent" /> : d.verified ? <Badge label="verified" tone="success" /> : d.cutoff ? <Badge label="estimate" tone="warning" /> : null}
                  </Row>
                  <Row gap={spacing.md}>
                    <View style={{ width: 110 }}>
                      <Input label="Cut-off" value={d.cutoff} onChangeText={(t) => edit(u.id, { cutoff: t.replace(/\D/g, '').slice(0, 3) })}
                        keyboardType="number-pad" placeholder="—" />
                    </View>
                    <View style={{ flex: 1, paddingTop: 22 }}>
                      <ToggleRow label="Verified" value={d.verified} onChange={(v) => edit(u.id, { verified: v })} />
                    </View>
                  </Row>
                </View>
              </React.Fragment>
            );
          })}
        </Card>
      ))}
      {courseId && <Button title={dirty.length ? `Save ${dirty.length} change(s)` : 'No changes'} icon="checkmark-circle" disabled={!dirty.length} loading={busy} onPress={save} />}
    </Screen>
  );
}
