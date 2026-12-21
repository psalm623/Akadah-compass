import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { FlatList, Pressable, StatusBar, useWindowDimensions, View } from 'react-native';
import Animated, { FadeInDown, FadeInUp } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { AppText, Button } from '@/components/ui';
import { radius, spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type IconName = React.ComponentProps<typeof Ionicons>['name'];

const SLIDES: { icon: IconName; tag: string; title: string; body: string }[] = [
  { icon: 'sparkles', tag: '3-minute quiz', title: 'Discover who you are', body: 'Find your career personality: Builder, Thinker, Creator, Helper, Leader or Organiser.' },
  { icon: 'compass', tag: '16+ careers', title: 'Find careers & courses', body: 'See careers that fit you, the university courses that lead there, and the exact JAMB subjects you need.' },
  { icon: 'rocket', tag: 'Admission ready', title: 'Plan your admission', body: "Check your chances with your JAMB score and O'level results, track deadlines and talk to mentors." },
];

export default function Welcome() {
  const { colors } = useTheme();
  const { width } = useWindowDimensions();
  const [index, setIndex] = useState(0);
  const list = useRef<FlatList>(null);
  const last = index === SLIDES.length - 1;

  return (
    <LinearGradient colors={colors.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={{ flex: 1 }}>
      <StatusBar barStyle="light-content" />
      <View style={{ position: 'absolute', width: 340, height: 340, borderRadius: 170, top: -120, right: -120, backgroundColor: 'rgba(255,255,255,0.07)' }} />
      <View style={{ position: 'absolute', width: 260, height: 260, borderRadius: 130, bottom: 140, left: -130, backgroundColor: 'rgba(255,107,74,0.25)' }} />
      <SafeAreaView style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: spacing.lg, paddingTop: spacing.sm }}>
          <AppText variant="subheading" color="#fff">Akadah Compass</AppText>
          {!last && (
            <Pressable onPress={() => router.push('/log-in')} accessibilityRole="button" hitSlop={12} style={{ minHeight: 44, justifyContent: 'center' }}>
              <AppText variant="label" color="rgba(255,255,255,0.85)">Log in</AppText>
            </Pressable>
          )}
        </View>

        <FlatList
          ref={list}
          data={SLIDES}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          keyExtractor={(s) => s.title}
          onMomentumScrollEnd={(e) => setIndex(Math.round(e.nativeEvent.contentOffset.x / width))}
          renderItem={({ item }) => (
            <View style={{ width, paddingHorizontal: spacing.xl, justifyContent: 'center', gap: spacing.lg }}>
              <Animated.View entering={FadeInUp.duration(500)} style={{ alignSelf: 'center' }}>
                <View style={{ width: 200, height: 200, borderRadius: 100, backgroundColor: 'rgba(255,255,255,0.10)', alignItems: 'center', justifyContent: 'center' }}>
                  <View style={{ width: 140, height: 140, borderRadius: 70, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center' }}>
                    <LinearGradient colors={colors.warm} style={{ width: 88, height: 88, borderRadius: 30, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-8deg' }] }}>
                      <Ionicons name={item.icon} size={44} color="#fff" />
                    </LinearGradient>
                  </View>
                </View>
              </Animated.View>
              <Animated.View entering={FadeInDown.duration(500).delay(100)} style={{ gap: spacing.sm }}>
                <View style={{ alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 4, borderRadius: radius.pill, backgroundColor: 'rgba(255,255,255,0.16)' }}>
                  <AppText variant="caption" color="#fff">{item.tag}</AppText>
                </View>
                <AppText variant="display" color="#fff">{item.title}</AppText>
                <AppText color="rgba(255,255,255,0.88)" style={{ fontSize: 17, lineHeight: 25 }}>{item.body}</AppText>
              </Animated.View>
            </View>
          )}
        />

        <View style={{ padding: spacing.lg, gap: spacing.md }}>
          <View style={{ flexDirection: 'row', gap: 8 }} accessibilityLabel={`Slide ${index + 1} of ${SLIDES.length}`}>
            {SLIDES.map((_, i) => (
              <View key={i} style={{ width: i === index ? 28 : 8, height: 8, borderRadius: radius.pill, backgroundColor: i === index ? colors.accent : 'rgba(255,255,255,0.35)' }} />
            ))}
          </View>
          {last ? (
            <>
              <Button title="Get started — it's free" kind="accent" icon="arrow-forward" onPress={() => router.push('/sign-up')} />
              <Button title="I already have an account" kind="glass" onPress={() => router.push('/log-in')} />
            </>
          ) : (
            <Button title="Next" kind="accent" icon="arrow-forward" onPress={() => list.current?.scrollToIndex({ index: index + 1 })} />
          )}
        </View>
      </SafeAreaView>
    </LinearGradient>
  );
}
