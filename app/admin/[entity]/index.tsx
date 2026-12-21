import { router, Stack, useLocalSearchParams } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Button, Card, Divider, EmptyState, ErrorState, Input, ListRow, Screen, SkeletonList } from '@/components/ui';
import { useQuery, unwrap } from '@/hooks/useQuery';
import { ENTITIES } from '@/lib/admin';
import { supabase } from '@/lib/supabase';

export default function EntityList() {
  const { entity } = useLocalSearchParams<{ entity: string }>();
  const cfg = ENTITIES[entity];
  const [q, setQ] = useState('');
  const { data, loading, error, reload } = useQuery(async () =>
    cfg ? unwrap<any[]>(await supabase.from(cfg.table).select(cfg.listSelect).order(cfg.orderBy)) : [], [entity]);

  const rows = useMemo(() => (data ?? []).filter((r) =>
    !q || cfg.searchKeys.some((k) => String(r[k] ?? '').toLowerCase().includes(q.toLowerCase()))), [data, q, cfg]);

  if (!cfg) return <Screen edges={[]}><ErrorState message="Unknown section." /></Screen>;

  return (
    <Screen edges={[]} onRefresh={reload}>
      <Stack.Screen options={{ title: cfg.title }} />
      <Button title={`Add ${cfg.singular}`} icon="add-circle"
        onPress={() => router.push({ pathname: '/admin/[entity]/[id]', params: { entity, id: 'new' } })} />
      <Input label="Search" value={q} onChangeText={setQ} placeholder={`Search ${cfg.title.toLowerCase()}`} />
      {loading ? <SkeletonList /> : error ? <ErrorState message={error} onRetry={reload} /> : !rows.length ? (
        <EmptyState emoji="🗂️" title={q ? 'No matches' : `No ${cfg.title.toLowerCase()} yet`} />
      ) : (
        <Card>
          {rows.map((r, i) => (
            <React.Fragment key={r.id}>
              {i > 0 && <Divider />}
              <ListRow icon={cfg.icon} iconColor={cfg.color} title={cfg.titleOf(r)} subtitle={cfg.subtitleOf(r)}
                onPress={() => router.push({ pathname: '/admin/[entity]/[id]', params: { entity, id: String(r.id) } })} />
            </React.Fragment>
          ))}
        </Card>
      )}
    </Screen>
  );
}
