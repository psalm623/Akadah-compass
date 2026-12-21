import { router } from 'expo-router';
import { StatusBar, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Brand, Button, Card, PathChart, Row } from '@/components/ui';
import { palette, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const POINTS = [
  { emoji: '🧭', text: '3-minute personality quiz' },
  { emoji: '🎓', text: 'Courses + exact JAMB subjects' },
  { emoji: '📊', text: 'Check your admission chances' },
];

export default function Welcome() {
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar barStyle="light-content" />
      <SafeAreaView edges={['top']} style={{ backgroundColor: palette.indigo, borderBottomLeftRadius: 28, borderBottomRightRadius: 28 }}>
        <View style={{ paddingHorizontal: spacing.md + 4, paddingTop: spacing.sm, paddingBottom: 26, gap: 6 }}>
          <Brand />
          <AppText color={colors.onHeaderMuted}>Find the career that fits you</AppText>
        </View>
      </SafeAreaView>

      <SafeAreaView edges={['bottom']} style={{ flex: 1, padding: spacing.md + 4, gap: spacing.md, justifyContent: 'space-between' }}>
        <View style={{ gap: spacing.md }}>
          <Card index={0} style={{ paddingTop: 24 }}>
            <PathChart height={130} />
          </Card>
          <Animated.View entering={FadeInDown.delay(250).duration(500)} style={{ gap: spacing.sm }}>
            <AppText variant="display">Don't pick a course blindly.</AppText>
            <AppText muted style={{ fontSize: 17, lineHeight: 25 }}>
              Take a 3-minute quiz. Find careers that fit you, the courses that lead there, and the JAMB subjects you need.
            </AppText>
          </Animated.View>
          <Animated.View entering={FadeInDown.delay(400).duration(500)} style={{ gap: 8 }}>
            {POINTS.map((p) => (
              <Row key={p.text} gap={10}>
                <AppText style={{ fontSize: 18 }}>{p.emoji}</AppText>
                <AppText variant="label">{p.text}</AppText>
              </Row>
            ))}
          </Animated.View>
        </View>
        <Animated.View entering={FadeInDown.delay(550).duration(500)} style={{ gap: 10 }}>
          <Button title="Get started — it's free" kind="accent" onPress={() => router.push('/sign-up')} />
          <Button title="I already have an account" kind="ghost" onPress={() => router.push('/log-in')} />
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}
