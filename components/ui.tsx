import Ionicons from '@expo/vector-icons/Ionicons';
import * as Haptics from 'expo-haptics';
import { isValidElement, useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import {
  ActivityIndicator, FlatList, Modal, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Switch, Text, TextInput,
  useWindowDimensions, View,
  type PressableProps, type StyleProp, type TextInputProps, type TextProps, type ViewStyle,
} from 'react-native';
import Animated, {
  Easing, FadeInDown, useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSpring, withTiming,
} from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { fonts, MIN_TOUCH, palette, radius, spacing } from '@/constants/theme';
import { useIsOnline } from '@/hooks/useNetwork';
import { useTheme } from '@/hooks/useTheme';

export type IconName = ComponentProps<typeof Ionicons>['name'];
const INDIGO = palette.indigo; // header + feature cards stay deep indigo in both themes

/** Light haptic tick; no-op on web. */
export function tick(kind: 'light' | 'select' | 'success' = 'light') {
  if (Platform.OS === 'web') return;
  if (kind === 'select') Haptics.selectionAsync().catch(() => {});
  else if (kind === 'success') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  else Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
}

// ---------- Pressable with spring scale ----------
const APressable = Animated.createAnimatedComponent(Pressable);

export function PressableScale({ style, onPressIn, onPressOut, scaleTo = 0.97, haptic = false, onPress, ...rest }:
  Omit<PressableProps, 'style'> & { style?: StyleProp<ViewStyle>; scaleTo?: number; haptic?: boolean }) {
  const s = useSharedValue(1);
  const anim = useAnimatedStyle(() => ({ transform: [{ scale: s.value }] }));
  return (
    <APressable
      {...rest}
      onPress={onPress ? (e) => { if (haptic) tick(); onPress(e); } : undefined}
      onPressIn={(e) => { s.value = withSpring(scaleTo, { damping: 18, stiffness: 420 }); onPressIn?.(e); }}
      onPressOut={(e) => { s.value = withSpring(1, { damping: 14, stiffness: 300 }); onPressOut?.(e); }}
      style={[style, anim]}
    />
  );
}

// ---------- Text ----------
type Variant = 'display' | 'title' | 'heading' | 'subheading' | 'body' | 'caption' | 'label';
const variantStyle: Record<Variant, { fontFamily: string; fontSize: number; lineHeight: number; letterSpacing?: number }> = {
  display: { fontFamily: fonts.black, fontSize: 36, lineHeight: 40, letterSpacing: -0.6 },
  title: { fontFamily: fonts.black, fontSize: 28, lineHeight: 32, letterSpacing: -0.4 },
  heading: { fontFamily: fonts.bold, fontSize: 20, lineHeight: 25, letterSpacing: -0.2 },
  subheading: { fontFamily: fonts.semibold, fontSize: 17, lineHeight: 22 },
  body: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 24 },
  caption: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: fonts.semibold, fontSize: 14, lineHeight: 20 },
};

export function AppText({ variant = 'body', muted, color, style, ...rest }: TextProps & { variant?: Variant; muted?: boolean; color?: string }) {
  const { colors } = useTheme();
  return (
    <Text
      maxFontSizeMultiplier={1.6}
      accessibilityRole={variant === 'display' || variant === 'title' || variant === 'heading' ? 'header' : undefined}
      style={[variantStyle[variant], { color: color ?? (muted ? colors.textMuted : colors.text) }, style]}
      {...rest}
    />
  );
}

// ---------- Screen ----------
export function Screen({
  children, scroll = true, padded = true, onRefresh, refreshing = false, edges = ['top'], header,
}: {
  children: ReactNode; scroll?: boolean; padded?: boolean; onRefresh?: () => void; refreshing?: boolean;
  edges?: ('top' | 'bottom')[];
  /** Edge-to-edge header (e.g. <Hero/>) drawn under the status bar. */
  header?: ReactNode;
}) {
  const { colors } = useTheme();
  const pad = padded ? { padding: spacing.md + 4, gap: spacing.md } : undefined;
  const body = <View style={pad}>{children}</View>;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={header ? [] : edges}>
      <OfflineBanner />
      {scroll ? (
        <ScrollView
          contentContainerStyle={{ paddingBottom: spacing.xl }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} /> : undefined}
        >
          {header}
          {body}
        </ScrollView>
      ) : (
        <View style={{ flex: 1 }}>{header}{body}</View>
      )}
    </SafeAreaView>
  );
}

export function OfflineBanner() {
  const online = useIsOnline();
  const { colors } = useTheme();
  if (online) return null;
  return (
    <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={{ backgroundColor: colors.warning, padding: spacing.sm }}>
      <Text style={{ color: '#fff', fontFamily: fonts.medium, textAlign: 'center' }}>
        You're offline. Some things won't load until you reconnect.
      </Text>
    </View>
  );
}

// ---------- Brand + Hero header ----------
export function Brand({ color = '#fff' }: { color?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }} accessible accessibilityLabel="Akadah Compass">
      <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: palette.coral }} />
      <Text style={{ fontFamily: fonts.black, fontSize: 20, color }}>Akadah Compass</Text>
    </View>
  );
}

/** Solid indigo header with rounded bottom corners (brand row, then optional title). */
export function Hero({ eyebrow, title, subtitle, children, right, brand = true }: {
  eyebrow?: string; title?: string; subtitle?: string; children?: ReactNode; right?: ReactNode; brand?: boolean;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.hero, { paddingTop: insets.top + spacing.md }]}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', minHeight: 32 }}>
        {brand ? <Brand /> : <View />}
        {right}
      </View>
      {(eyebrow || title || subtitle) && (
        <Animated.View entering={FadeInDown.duration(380)} style={{ gap: 4, marginTop: spacing.sm }}>
          {eyebrow ? <AppText variant="caption" color={colors.onHeaderMuted}>{eyebrow}</AppText> : null}
          {title ? <AppText variant="title" color="#fff">{title}</AppText> : null}
          {subtitle ? <AppText color={colors.onHeaderMuted}>{subtitle}</AppText> : null}
        </Animated.View>
      )}
      {children}
    </View>
  );
}

// ---------- Button ----------
type ButtonKind = 'primary' | 'accent' | 'outline' | 'ghost' | 'link' | 'danger' | 'glass';
export function Button({
  title, onPress, kind = 'primary', loading, disabled, icon, style, accessibilityHint, compact,
}: {
  title: string; onPress?: PressableProps['onPress']; kind?: ButtonKind; loading?: boolean; disabled?: boolean;
  icon?: IconName | ReactNode; style?: StyleProp<ViewStyle>; accessibilityHint?: string; compact?: boolean;
}) {
  const { colors, dark } = useTheme();
  const bg = { primary: INDIGO, accent: colors.cta, outline: 'transparent', ghost: colors.soft, link: 'transparent', danger: colors.danger, glass: 'rgba(255,255,255,0.18)' }[kind];
  const fg = { primary: '#fff', accent: '#fff', outline: colors.primary, ghost: colors.text, link: colors.primary, danger: dark ? '#14163A' : '#fff', glass: '#fff' }[kind];
  const isDisabled = disabled || loading;
  const iconEl = typeof icon === 'string' ? <Ionicons name={icon as IconName} size={20} color={fg} /> : icon;
  return (
    <PressableScale
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      disabled={isDisabled}
      haptic
      onPress={onPress ?? undefined}
      style={[
        styles.button,
        compact && styles.compact,
        { backgroundColor: bg, borderColor: kind === 'outline' ? colors.primary : 'transparent', opacity: isDisabled ? 0.5 : 1 },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          {iconEl as ReactNode}
          <Text style={{ color: fg, fontFamily: kind === 'accent' ? fonts.bold : fonts.semibold, fontSize: kind === 'accent' && !compact ? 18 : 16 }}
            maxFontSizeMultiplier={1.4}>{title}</Text>
        </View>
      )}
    </PressableScale>
  );
}

// ---------- Input ----------
export function Input({ label, error, hint, style, onFocus, onBlur, ...rest }: TextInputProps & { label: string; error?: string | null; hint?: string }) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  return (
    <View style={{ gap: 6 }}>
      <AppText variant="label">{label}</AppText>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={hint}
        placeholderTextColor={colors.textMuted}
        onFocus={(e) => { setFocused(true); onFocus?.(e); }}
        onBlur={(e) => { setFocused(false); onBlur?.(e); }}
        {...rest}
        style={[styles.input, {
          color: colors.text, backgroundColor: colors.surface,
          borderColor: error ? colors.danger : focused ? colors.primary : colors.soft,
        }, style]}
      />
      {error ? <AppText variant="caption" color={colors.danger} accessibilityLiveRegion="polite">{error}</AppText>
        : hint ? <AppText variant="caption" muted>{hint}</AppText> : null}
    </View>
  );
}

// ---------- Select (bottom sheet list) ----------
export function Select<T extends string>({
  label, value, options, onChange, placeholder = 'Select…', error,
}: {
  label: string; value: T | null | undefined; options: readonly { label: string; value: T }[] | readonly T[];
  onChange: (v: T) => void; placeholder?: string; error?: string | null;
}) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const opts = (options as readonly (T | { label: string; value: T })[]).map((o) => (typeof o === 'string' ? { label: o, value: o } : o));
  const current = opts.find((o) => o.value === value);
  return (
    <View style={{ gap: 6 }}>
      <AppText variant="label">{label}</AppText>
      <PressableScale
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${current?.label ?? 'not selected'}`}
        accessibilityHint="Opens a list of options"
        onPress={() => { tick('select'); setOpen(true); }}
        scaleTo={0.99}
        style={[styles.input, { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.surface, borderColor: error ? colors.danger : colors.soft }]}
      >
        <AppText muted={!current} style={{ flex: 1 }} numberOfLines={1}>{current?.label ?? placeholder}</AppText>
        <Ionicons name="chevron-down" size={18} color={colors.textMuted} />
      </PressableScale>
      {error ? <AppText variant="caption" color={colors.danger}>{error}</AppText> : null}
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} accessibilityLabel="Close list" />
        <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
          <View style={{ alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: colors.soft, marginTop: 10 }} />
          <AppText variant="heading" style={{ padding: spacing.md + 4 }}>{label}</AppText>
          <FlatList
            data={opts}
            keyExtractor={(o) => o.value}
            renderItem={({ item }) => {
              const sel = item.value === value;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: sel }}
                  onPress={() => { tick('select'); onChange(item.value); setOpen(false); }}
                  style={({ pressed }) => ({ minHeight: MIN_TOUCH + 8, flexDirection: 'row', alignItems: 'center', paddingHorizontal: spacing.md + 4,
                    backgroundColor: sel ? colors.soft : pressed ? colors.background : 'transparent' })}
                >
                  <AppText style={{ flex: 1 }} variant={sel ? 'label' : 'body'}>{item.label}</AppText>
                  {sel && <Ionicons name="checkmark-circle" size={22} color={colors.primary} />}
                </Pressable>
              );
            }}
          />
        </View>
      </Modal>
    </View>
  );
}

// ---------- Cards ----------
type CardTone = 'default' | 'indigo' | 'coral' | 'locked' | 'soft';
/** Flat card. Pass `index` to stagger its entrance animation in a list. */
export function Card({ children, style, onPress, accessibilityLabel, index, tone = 'default' }: {
  children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; accessibilityLabel?: string; index?: number; tone?: CardTone;
}) {
  const { colors } = useTheme();
  const toneStyle: ViewStyle = {
    default: { backgroundColor: colors.surface },
    soft: { backgroundColor: colors.soft },
    indigo: { backgroundColor: INDIGO },
    coral: { backgroundColor: colors.cta },
    locked: { backgroundColor: colors.surface, borderWidth: 2, borderStyle: 'dashed' as const, borderColor: palette.coral },
  }[tone];
  const entering = index != null ? FadeInDown.delay(Math.min(index, 8) * 70).duration(420).easing(Easing.out(Easing.cubic)) : undefined;
  const base = [styles.card, toneStyle, style];
  if (!onPress) return <Animated.View entering={entering} style={base}>{children}</Animated.View>;
  return (
    <Animated.View entering={entering}>
      <PressableScale accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress} haptic style={base}>
        {children}
      </PressableScale>
    </Animated.View>
  );
}

/** Solid indigo (or coral when `warm`) feature card. */
export function GradientCard({ children, warm, style, onPress, accessibilityLabel, index }: {
  children: ReactNode; warm?: boolean; style?: StyleProp<ViewStyle>; onPress?: () => void; accessibilityLabel?: string; index?: number;
}) {
  return <Card tone={warm ? 'coral' : 'indigo'} style={style} onPress={onPress} accessibilityLabel={accessibilityLabel} index={index}>{children}</Card>;
}

export function Chip({ label, selected, onPress, color }: { label: string; selected?: boolean; onPress?: () => void; color?: string }) {
  const { colors } = useTheme();
  const bg = selected ? (color ?? INDIGO) : colors.soft;
  return (
    <PressableScale
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityState={{ selected: !!selected }}
      onPress={onPress ? () => { tick('select'); onPress(); } : undefined}
      disabled={!onPress}
      hitSlop={4}
      scaleTo={0.94}
      style={[styles.chip, { backgroundColor: bg }]}
    >
      <Text style={{ color: selected ? '#fff' : colors.text, fontFamily: fonts.medium, fontSize: 14 }}>{label}</Text>
    </PressableScale>
  );
}

/** Animated progress bar: fills from 0 on mount and animates on change. Coral by default. */
export function ProgressBar({ value, color, height = 8, label, track, delay = 0 }: {
  value: number; color?: string; height?: number; label?: string; track?: string; delay?: number;
}) {
  const { colors } = useTheme();
  const pct = Math.max(0, Math.min(1, value));
  const w = useSharedValue(0);
  useEffect(() => { w.value = withDelay(delay, withTiming(pct, { duration: 700, easing: Easing.out(Easing.cubic) })); }, [pct, delay, w]);
  const anim = useAnimatedStyle(() => ({ width: `${w.value * 100}%` }));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }}
      style={{ height, borderRadius: height, backgroundColor: track ?? colors.soft, overflow: 'hidden' }}
    >
      <Animated.View style={[{ height: '100%', backgroundColor: color ?? palette.coral, borderRadius: height }, anim]} />
    </View>
  );
}

/** Number that counts up from 0 (e.g. match percentages). */
export function CountUp({ to, suffix = '', prefix = '', duration = 900, style, variant = 'heading', color }: {
  to: number; suffix?: string; prefix?: string; duration?: number; style?: TextProps['style']; variant?: Variant; color?: string;
}) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let raf = 0; const start = Date.now();
    const step = () => {
      const t = Math.min(1, (Date.now() - start) / duration);
      setN(Math.round(to * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [to, duration]);
  return <AppText variant={variant} color={color} style={style} accessibilityLabel={`${prefix}${to}${suffix}`}>{prefix}{n}{suffix}</AppText>;
}

/** The rising "path" bar illustration from the brand prototype. */
export function PathChart({ height = 120, bars = [40, 65, 50, 85, 70, 100] }: { height?: number; bars?: number[] }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', gap: 8, height }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {bars.map((h, i) => <PathBar key={i} h={h} i={i} />)}
    </View>
  );
}
function PathBar({ h, i }: { h: number; i: number }) {
  const v = useSharedValue(0);
  useEffect(() => { v.value = withDelay(150 + i * 90, withSpring(h, { damping: 12, stiffness: 110 })); }, [h, i, v]);
  const anim = useAnimatedStyle(() => ({ height: `${v.value}%` }));
  return <Animated.View style={[{ flex: 1, borderTopLeftRadius: 10, borderTopRightRadius: 10, borderBottomLeftRadius: 4, borderBottomRightRadius: 4,
    backgroundColor: (i + 1) % 3 === 0 ? palette.coral : INDIGO }, anim]} />;
}

type Piece = { x: number; drift: number; delay: number; size: number; color: string; rot: number; dur: number };
/** One-shot confetti burst. Render it to celebrate; it removes itself. */
export function Confetti({ count = 36 }: { count?: number }) {
  const { width, height } = useWindowDimensions();
  const [done, setDone] = useState(false);
  const pieces = useRef<Piece[]>(Array.from({ length: count }, (_, i) => ({
    x: Math.random() * width, drift: (Math.random() - 0.5) * 120, delay: Math.random() * 400, size: 6 + Math.random() * 6,
    color: [palette.coral, INDIGO, '#FFC24A', '#14866D', '#B0388F'][i % 5], rot: Math.random() * 720 - 360, dur: 1800 + Math.random() * 900,
  }))).current;
  useEffect(() => { const t = setTimeout(() => setDone(true), 3400); return () => clearTimeout(t); }, []);
  if (done) return null;
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {pieces.map((p, i) => <ConfettiPiece key={i} p={p} height={height} />)}
    </View>
  );
}
function ConfettiPiece({ p, height }: { p: Piece; height: number }) {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withDelay(p.delay, withTiming(1, { duration: p.dur, easing: Easing.in(Easing.quad) })); }, [p, t]);
  const anim = useAnimatedStyle(() => ({
    opacity: 1 - t.value * 0.6,
    transform: [{ translateY: -40 + t.value * (height + 80) }, { translateX: p.drift * t.value }, { rotate: `${p.rot * t.value}deg` }],
  }));
  return <Animated.View style={[{ position: 'absolute', left: p.x, top: 0, width: p.size, height: p.size * 1.6, borderRadius: 2, backgroundColor: p.color }, anim]} />;
}

// ---------- Loading / empty / error states ----------
export function Skeleton({ height = 16, width = '100%', style }: { height?: number; width?: number | `${number}%`; style?: StyleProp<ViewStyle> }) {
  const { colors } = useTheme();
  const o = useSharedValue(0.5);
  useEffect(() => { o.value = withRepeat(withTiming(1, { duration: 700 }), -1, true); }, [o]);
  const anim = useAnimatedStyle(() => ({ opacity: o.value }));
  return <Animated.View style={[{ height, width, borderRadius: radius.sm, backgroundColor: colors.skeleton }, anim, style]} />;
}

export function SkeletonList({ count = 4, height = 84 }: { count?: number; height?: number }) {
  return (
    <View style={{ gap: spacing.md }} accessibilityLabel="Loading" accessibilityRole="progressbar">
      {Array.from({ length: count }).map((_, i) => <Skeleton key={i} height={height} style={{ borderRadius: 20 }} />)}
    </View>
  );
}

export function EmptyState({ emoji = '🧭', title, message, action }: { emoji?: string; title: string; message?: string; action?: ReactNode }) {
  const { colors } = useTheme();
  return (
    <Animated.View entering={FadeInDown.duration(400)} style={{ alignItems: 'center', padding: spacing.lg, gap: spacing.sm }}>
      <View style={{ width: 84, height: 84, borderRadius: 28, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' }}>
        <Text style={{ fontSize: 38 }} accessibilityElementsHidden importantForAccessibility="no">{emoji}</Text>
      </View>
      <AppText variant="heading" style={{ textAlign: 'center' }}>{title}</AppText>
      {message ? <AppText muted style={{ textAlign: 'center' }}>{message}</AppText> : null}
      {action}
    </Animated.View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <EmptyState
      emoji="⚠️"
      title="Couldn't load this"
      message={message}
      action={onRetry ? <Button title="Try again" kind="ghost" compact onPress={onRetry} /> : undefined}
    />
  );
}

export function Banner({ kind = 'info', children }: { kind?: 'info' | 'warning' | 'error' | 'success'; children: ReactNode }) {
  const { colors } = useTheme();
  const c = { info: colors.primary, warning: colors.warning, error: colors.danger, success: colors.success }[kind];
  const icon = ({ info: 'information-circle', warning: 'warning', error: 'alert-circle', success: 'checkmark-circle' } as const)[kind];
  return (
    <Animated.View entering={FadeInDown.duration(300)} accessibilityRole={kind === 'error' ? 'alert' : undefined}
      style={{ flexDirection: 'row', gap: spacing.sm, backgroundColor: c + '18', padding: spacing.md, borderRadius: 16, alignItems: 'flex-start' }}>
      <Ionicons name={icon} size={20} color={c} style={{ marginTop: 1 }} />
      <View style={{ flex: 1 }}>{!isValidElement(children) ? <AppText variant="caption" style={{ fontSize: 14, lineHeight: 20 }}>{children}</AppText> : children}</View>
    </Animated.View>
  );
}

export function Row({ children, gap = spacing.sm, wrap, style }: { children: ReactNode; gap?: number; wrap?: boolean; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap, flexWrap: wrap ? 'wrap' : 'nowrap' }, style]}>{children}</View>;
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm }}>
      <AppText variant="heading">{title}</AppText>
      {action ? (
        <Pressable onPress={onAction} accessibilityRole="button" hitSlop={12} style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}>
          <AppText variant="label" color={colors.primary}>{action} →</AppText>
        </Pressable>
      ) : null}
    </View>
  );
}

/** Rounded icon badge. */
export function IconBubble({ name, color, size = 22, bg }: { name: IconName; color?: string; size?: number; bg?: string }) {
  const { colors } = useTheme();
  const c = color ?? colors.primary;
  return (
    <View style={{ width: size * 2, height: size * 2, borderRadius: size * 0.7, alignItems: 'center', justifyContent: 'center', backgroundColor: bg ?? c + '1F' }}>
      <Ionicons name={name} size={size} color={c} />
    </View>
  );
}

export function ActionTile({ icon, label, sub, color, onPress, index }: { icon: IconName; label: string; sub?: string; color?: string; onPress: () => void; index?: number }) {
  return (
    <View style={{ flex: 1 }}>
      <Card onPress={onPress} accessibilityLabel={label} index={index} style={{ minHeight: 128, justifyContent: 'space-between' }}>
        <IconBubble name={icon} color={color} />
        <View>
          <AppText variant="subheading">{label}</AppText>
          {sub ? <AppText variant="caption" muted>{sub}</AppText> : null}
        </View>
      </Card>
    </View>
  );
}

export function StatCard({ label, value, icon, color, index }: { label: string; value: string | number; icon: IconName; color?: string; index?: number }) {
  return (
    <View style={{ flex: 1, minWidth: 140 }}>
      <Card accessibilityLabel={`${label}: ${value}`} index={index}>
        <IconBubble name={icon} color={color} size={18} />
        {typeof value === 'number' ? <CountUp to={value} variant="title" /> : <AppText variant="title">{value}</AppText>}
        <AppText variant="caption" muted>{label}</AppText>
      </Card>
    </View>
  );
}

/** Tappable list row with optional icon, subtitle and trailing element. */
export function ListRow({ title, subtitle, icon, iconColor, right, onPress, accessibilityLabel }: {
  title: string; subtitle?: string; icon?: IconName; iconColor?: string; right?: ReactNode; onPress?: () => void; accessibilityLabel?: string;
}) {
  const { colors } = useTheme();
  return (
    <PressableScale onPress={onPress} disabled={!onPress} haptic={!!onPress} scaleTo={0.98} accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={accessibilityLabel ?? [title, subtitle].filter(Boolean).join(', ')}
      style={{ minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm }}>
      {icon ? <IconBubble name={icon} color={iconColor} size={18} /> : null}
      <View style={{ flex: 1 }}>
        <AppText variant="label" style={{ fontSize: 15 }}>{title}</AppText>
        {subtitle ? <AppText variant="caption" muted numberOfLines={2}>{subtitle}</AppText> : null}
      </View>
      {right ?? (onPress ? <Ionicons name="chevron-forward" size={18} color={colors.textMuted} /> : null)}
    </PressableScale>
  );
}

export function Badge({ label, tone = 'primary' }: { label: string; tone?: 'primary' | 'accent' | 'success' | 'warning' | 'danger' | 'muted' | 'glass' | 'solid' }) {
  const { colors } = useTheme();
  if (tone === 'solid') {
    return (
      <View style={{ alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill, backgroundColor: palette.coral }}>
        <Text style={{ color: '#fff', fontFamily: fonts.semibold, fontSize: 13 }}>{label}</Text>
      </View>
    );
  }
  const c = { primary: colors.primary, accent: colors.accentText, success: colors.success, warning: colors.warning, danger: colors.danger, muted: colors.text, glass: '#FFFFFF' }[tone];
  const bg = tone === 'glass' ? 'rgba(255,255,255,0.2)' : tone === 'muted' ? colors.soft : c + '1F';
  return (
    <View style={{ alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: radius.pill, backgroundColor: bg }}>
      <Text style={{ color: c, fontFamily: tone === 'muted' ? fonts.regular : fonts.semibold, fontSize: 13 }}>{label}</Text>
    </View>
  );
}

export function ToggleRow({ label, value, onChange, hint }: { label: string; value: boolean; onChange: (v: boolean) => void; hint?: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ minHeight: MIN_TOUCH + 4, flexDirection: 'row', alignItems: 'center', gap: spacing.md }}>
      <View style={{ flex: 1 }}>
        <AppText variant="label">{label}</AppText>
        {hint ? <AppText variant="caption" muted>{hint}</AppText> : null}
      </View>
      <Switch value={value} onValueChange={(v) => { tick('select'); onChange(v); }} accessibilityLabel={label}
        trackColor={{ true: INDIGO, false: colors.soft }} thumbColor="#fff" />
    </View>
  );
}

export function Divider() {
  const { colors } = useTheme();
  return <View style={{ height: 1, backgroundColor: colors.soft }} />;
}

const styles = StyleSheet.create({
  hero: { backgroundColor: INDIGO, paddingHorizontal: spacing.md + 4, paddingBottom: 28, borderBottomLeftRadius: 28, borderBottomRightRadius: 28, gap: spacing.sm },
  button: { minHeight: 54, borderRadius: 14, paddingHorizontal: spacing.lg, alignItems: 'center', justifyContent: 'center', borderWidth: 2 },
  compact: { minHeight: 44, paddingHorizontal: spacing.md, alignSelf: 'flex-start' },
  input: { minHeight: 52, borderWidth: 2, borderRadius: 14, paddingHorizontal: spacing.md, fontFamily: fonts.regular, fontSize: 16 },
  card: { borderRadius: 20, padding: 18, gap: spacing.sm },
  chip: { minHeight: 44, paddingHorizontal: 16, borderRadius: 14, justifyContent: 'center' },
  backdrop: { flex: 1, backgroundColor: 'rgba(15,16,48,0.5)' },
  sheet: { maxHeight: '72%', borderTopLeftRadius: 28, borderTopRightRadius: 28, paddingBottom: spacing.xl },
});
