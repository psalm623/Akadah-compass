import { useEffect, useState } from 'react';
import { Switch } from 'react-native';
import { AppText, Banner, Card, Chip, EmptyState, ErrorState, Row, Screen, SkeletonList } from '@/components/ui';
import { EVENT_TYPE_LABEL } from '@/constants/data';
import { useQuery } from '@/hooks/useQuery';
import { useTheme } from '@/hooks/useTheme';
import { getUpcomingEvents } from '@/lib/api';
import { disableReminder, enableReminder, getReminders } from '@/lib/notifications';
import { friendlyError } from '@/lib/supabase';

export default function Calendar() {
  const { colors } = useTheme();
  const { data, loading, error, reload } = useQuery(() => getUpcomingEvents());
  const [on, setOn] = useState<Record<string, boolean>>({});
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => { getReminders().then((r) => setOn(Object.fromEntries(Object.keys(r).map((k) => [k, true])))); }, []);

  const toggle = async (ev: NonNullable<typeof data>[number], value: boolean) => {
    setMsg(null);
    try {
      if (value) {
        const n = await enableReminder(ev);
        if (n === 0) setMsg('This event is too soon for a reminder.');
      } else await disableReminder(ev.id);
      setOn((o) => ({ ...o, [ev.id]: value }));
    } catch (e) { setMsg(friendlyError(e)); }
  };

  return (
    <Screen edges={[]} onRefresh={reload}>
      <Banner kind="warning">Dates marked "estimated" are not official. Confirm on jamb.gov.ng and your school's website.</Banner>
      {msg && <Banner kind="error">{msg}</Banner>}
      {loading ? <SkeletonList /> : error ? <ErrorState message={error} onRetry={reload} /> : !data?.length ? (
        <EmptyState emoji="📅" title="No upcoming events" message="New dates will appear here when announced." />
      ) : data.map((ev) => (
        <Card key={ev.id}>
          <Row style={{ justifyContent: 'space-between' }}>
            <Chip label={EVENT_TYPE_LABEL[ev.type] ?? ev.type} />
            <AppText variant="label" color={colors.accentText}>{new Date(ev.date).toDateString()}</AppText>
          </Row>
          <AppText variant="subheading">{ev.title}</AppText>
          {ev.description && <AppText muted>{ev.description}</AppText>}
          <Row style={{ justifyContent: 'space-between', minHeight: 44 }}>
            <AppText variant="label">Remind me (1 week & 1 day before)</AppText>
            <Switch value={!!on[ev.id]} onValueChange={(v) => toggle(ev, v)} accessibilityLabel={`Reminder for ${ev.title}`}
              trackColor={{ true: colors.primary, false: colors.border }} />
          </Row>
        </Card>
      ))}
    </Screen>
  );
}
