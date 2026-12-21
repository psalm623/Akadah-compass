import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { FlatList, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Button } from '@/components/ui';
import { radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const SLIDES = [
  { emoji: '🧭', title: 'Discover who you are', body: 'Take a 12-question quiz to find your career personality — Builder, Thinker, Creator, Helper, Leader or Organiser.' },
  { emoji: '🎓', title: 'Find careers & courses', body: 'See careers that fit you, the university courses that lead there, and the exact JAMB subjects you need.' },
  { emoji: '📈', title: 'Plan your admission', body: 'Check your chances with your JAMB score and O\'level results, track deadlines, and talk to mentors.' },
];

export default function Welcome() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const list = useRef<FlatList>(null);
  const last = index === SLIDES.length - 1;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <FlatList
        ref={list}
        data={SLIDES}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        keyExtractor={(s) => s.title}
        onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
        renderItem={({ item }) => (
          <View style={{ width, padding: spacing.xl, justifyContent: 'center', alignItems: 'center', gap: spacing.md }}>
            <View style={{ width: 140, height: 140, borderRadius: 70, backgroundColor: colors.surfaceAlt, alignItems: 'center', justifyContent: 'center' }}>
              <AppText style={{ fontSize: 64, lineHeight: 76 }} accessibilityElementsHidden>{item.emoji}</AppText>
            </View>
            <AppText variant="title" style={{ textAlign: 'center' }}>{item.title}</AppText>
            <AppText muted style={{ textAlign: 'center', fontSize: 16 }}>{item.body}</AppText>
          </View>
        )}
      />
      <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 8 }} accessibilityLabel={`Slide ${index + 1} of ${SLIDES.length}`}>
        {SLIDES.map((_, i) => (
          <View key={i} style={{ width: i === index ? 22 : 8, height: 8, borderRadius: radius.pill, backgroundColor: i === index ? colors.accent : colors.border }} />
        ))}
      </View>
      <View style={{ padding: spacing.lg, gap: spacing.sm }}>
        {last ? (
          <Button title="Get started" onPress={() => router.push('/sign-up')} />
        ) : (
          <Button title="Next" onPress={() => list.current?.scrollToIndex({ index: index + 1 })} />
        )}
        <Button title="I already have an account" kind="ghost" onPress={() => router.push('/log-in')} />
      </View>
    </SafeAreaView>
  );
}
