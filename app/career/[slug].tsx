import { Stack, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { WebView } from 'react-native-webview';
import { AppText, Card, Chip, ErrorState, Row, Screen, SkeletonList, Button } from '@/components/ui';
import { RIASEC } from '@/constants/data';
import { radius, spacing } from '@/constants/theme';
import { useQuery } from '@/hooks/useQuery';
import { useTheme } from '@/hooks/useTheme';
import { getCareer, getUniversitiesForCourse } from '@/lib/api';
import type { RiasecType } from '@/types';

function embedUrl(url: string) {
  const yt = url.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
  return yt ? `https://www.youtube-nocookie.com/embed/${yt[1]}?playsinline=1` : url;
}

export default function CareerDetail() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [openCourse, setOpenCourse] = useState<number | null>(null);

  const { data, loading, error, reload } = useQuery(async () => {
    const career = await getCareer(slug);
    if (!career) return null;
    const unis = await Promise.all((career.courses ?? []).map(async (c) => [c.id, await getUniversitiesForCourse(c.id)] as const));
    return { career, unis: Object.fromEntries(unis) as Record<number, any[]> };
  }, [slug]);

  if (loading) return <Screen edges={[]}><SkeletonList /></Screen>;
  if (error) return <Screen edges={[]}><ErrorState message={error} onRetry={reload} /></Screen>;
  if (!data) return <Screen edges={[]}><ErrorState message="Career not found." /></Screen>;
  const { career, unis } = data;

  return (
    <Screen edges={[]}>
      <Stack.Screen options={{ title: career.name }} />
      <AppText variant="title">{career.name}</AppText>
      <Row wrap>{(career.riasec_code.split('') as RiasecType[]).map((t) => <Chip key={t} label={RIASEC[t].name} />)}</Row>
      <AppText>{career.description}</AppText>
      <Card>
        <AppText variant="label">💰 Typical salary in Nigeria</AppText>
        <AppText>{career.salary_range ?? 'Varies'}</AppText>
        <AppText variant="caption" muted>Rough guide only — pay varies by employer, city and experience.</AppText>
        <AppText variant="label">🎓 {career.is_degree_required ? 'A degree is usually required' : 'Possible with or without a degree (skills & portfolio matter)'}</AppText>
      </Card>

      {career.video_url && (
        <View style={{ height: ((width - 32) * 9) / 16, borderRadius: radius.md, overflow: 'hidden' }} accessibilityLabel={`Video about ${career.name}`}>
          <WebView source={{ uri: embedUrl(career.video_url) }} allowsFullscreenVideo allowsInlineMediaPlayback mediaPlaybackRequiresUserAction />
        </View>
      )}

      <AppText variant="heading">Courses to study</AppText>
      {(career.courses ?? []).map((c) => (
        <Card key={c.id}>
          <AppText variant="subheading">{c.name}</AppText>
          <AppText variant="caption" muted>Faculty: {c.faculty}</AppText>
          <AppText><AppText variant="label">JAMB subjects: </AppText>{c.jamb_subjects}</AppText>
          <AppText><AppText variant="label">O'level credits: </AppText>
            {[...c.olevel_requirements.required, c.olevel_requirements.any_of && `+ ${c.olevel_requirements.any_of.count} of ${c.olevel_requirements.any_of.subjects.join('/')}`].filter(Boolean).join(', ')}
          </AppText>
          <Button title={openCourse === c.id ? 'Hide universities' : `Universities offering it (${unis[c.id]?.length ?? 0})`} kind="ghost" compact
            onPress={() => setOpenCourse(openCourse === c.id ? null : c.id)} />
          {openCourse === c.id && (unis[c.id] ?? []).map((u) => (
            <Row key={u.university.id} style={{ justifyContent: 'space-between' }}>
              <AppText style={{ flex: 1 }}>{u.university.name} <AppText variant="caption" muted>· {u.university.state}</AppText></AppText>
              <AppText variant="caption" color={u.is_verified ? colors.text : colors.warning}>{u.cutoff_mark}{u.is_verified ? '' : '*'}</AppText>
            </Row>
          ))}
          {openCourse === c.id && <AppText variant="caption" muted>* Estimated cut-off — confirm with the university.</AppText>}
        </Card>
      ))}
    </Screen>
  );
}
