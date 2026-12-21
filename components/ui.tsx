import Ionicons from '@expo/vector-icons/Ionicons';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import {
  ActivityIndicator, FlatList, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Switch, Text, TextInput, View,
  type PressableProps, type StyleProp, type TextInputProps, type TextProps, type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { elevation, fonts, MIN_TOUCH, radius, spacing } from '@/constants/theme';
import { useIsOnline } from '@/hooks/useNetwork';
import { useTheme } from '@/hooks/useTheme';

// ---------- Text ----------
type Variant = 'display' | 'title' | 'heading' | 'subheading' | 'body' | 'caption' | 'label';
const variantStyle: Record<Variant, { fontFamily: string; fontSize: number; lineHeight: number }> = {
  display: { fontFamily: fonts.bold, fontSize: 34, lineHeight: 40 },
  title: { fontFamily: fonts.bold, fontSize: 28, lineHeight: 34 },
  heading: { fontFamily: fonts.semibold, fontSize: 20, lineHeight: 26 },
  subheading: { fontFamily: fonts.semibold, fontSize: 16, lineHeight: 22 },
  body: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 22 },
  caption: { fontFamily: fonts.regular, fontSize: 13, lineHeight: 18 },
  label: { fontFamily: fonts.medium, fontSize: 14, lineHeight: 20 },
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
  const pad = padded ? { padding: spacing.md, gap: spacing.md } : undefined;
  const body = <View style={[pad, header ? { marginTop: -spacing.lg } : null]}>{children}</View>;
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

// ---------- Button ----------
type ButtonKind = 'primary' | 'accent' | 'outline' | 'ghost' | 'danger' | 'glass';
export type IconName = ComponentProps<typeof Ionicons>['name'];
export function Button({
  title, onPress, kind = 'primary', loading, disabled, icon, style, accessibilityHint, compact,
}: {
  title: string; onPress?: PressableProps['onPress']; kind?: ButtonKind; loading?: boolean; disabled?: boolean;
  icon?: IconName | ReactNode; style?: StyleProp<ViewStyle>; accessibilityHint?: string; compact?: boolean;
}) {
  const { colors } = useTheme();
  const gradient = kind === 'primary' ? colors.hero : kind === 'accent' ? colors.warm : null;
  const bg = { primary: colors.primary, accent: colors.accent, outline: 'transparent', ghost: 'transparent', danger: colors.danger, glass: colors.glass }[kind];
  const { dark } = useTheme();
  const fg = { primary: '#fff', accent: '#14163A', outline: colors.primary, ghost: colors.primary, danger: dark ? '#14163A' : '#fff', glass: '#fff' }[kind];
  const isDisabled = disabled || loading;
  const iconEl = typeof icon === 'string' ? <Ionicons name={icon as IconName} size={19} color={fg} /> : icon;
  const content = loading ? <ActivityIndicator color={fg} /> : (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
      {iconEl}
      <Text style={{ color: fg, fontFamily: fonts.semibold, fontSize: 16 }} maxFontSizeMultiplier={1.4}>{title}</Text>
    </View>
  );
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        { borderRadius: radius.md, opacity: isDisabled ? 0.5 : 1, transform: [{ scale: pressed ? 0.98 : 1 }] },
        gradient && !isDisabled && elevation(kind === 'accent' ? colors.accent : colors.shadow, 1),
        compact && { alignSelf: 'flex-start' },
        style,
      ]}
    >
      {gradient ? (
        <LinearGradient colors={gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={[styles.button, compact && styles.compact, { borderColor: 'transparent' }]}>
          {content}
        </LinearGradient>
      ) : (
        <View style={[styles.button, compact && styles.compact, { backgroundColor: bg, borderColor: kind === 'outline' ? colors.primary : 'transparent' }]}>
          {content}
        </View>
      )}
    </Pressable>
  );
}

// ---------- Input ----------
export function Input({ label, error, hint, ...rest }: TextInputProps & { label: string; error?: string | null; hint?: string }) {
  const { colors } = useTheme();
  return (
    <View style={{ gap: 6 }}>
      <AppText variant="label">{label}</AppText>
      <TextInput
        accessibilityLabel={label}
        accessibilityHint={hint}
        placeholderTextColor={colors.textMuted}
        style={[styles.input, { color: colors.text, backgroundColor: colors.surface, borderColor: error ? colors.danger : colors.border }]}
        {...rest}
      />
      {error ? <AppText variant="caption" color={colors.danger} accessibilityLiveRegion="polite">{error}</AppText>
        : hint ? <AppText variant="caption" muted>{hint}</AppText> : null}
    </View>
  );
}

// ---------- Select (modal list) ----------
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
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label}: ${current?.label ?? 'not selected'}`}
        accessibilityHint="Opens a list of options"
        onPress={() => setOpen(true)}
        style={[styles.input, { justifyContent: 'center', backgroundColor: colors.surface, borderColor: error ? colors.danger : colors.border }]}
      >
        <AppText muted={!current}>{current?.label ?? placeholder}</AppText>
      </Pressable>
      {error ? <AppText variant="caption" color={colors.danger}>{error}</AppText> : null}
      <Modal visible={open} transparent animationType="slide" onRequestClose={() => setOpen(false)}>
        <Pressable style={styles.backdrop} onPress={() => setOpen(false)} accessibilityLabel="Close list" />
        <View style={[styles.sheet, { backgroundColor: colors.surface }]}>
          <AppText variant="subheading" style={{ padding: spacing.md }}>{label}</AppText>
          <FlatList
            data={opts}
            keyExtractor={(o) => o.value}
            renderItem={({ item }) => (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: item.value === value }}
                onPress={() => { onChange(item.value); setOpen(false); }}
                style={{ minHeight: MIN_TOUCH + 4, justifyContent: 'center', paddingHorizontal: spacing.md,
                  backgroundColor: item.value === value ? colors.surfaceAlt : 'transparent' }}
              >
                <AppText>{item.label}</AppText>
              </Pressable>
            )}
          />
        </View>
      </Modal>
    </View>
  );
}

// ---------- Card / Chip / Progress ----------
export function Card({ children, style, onPress, accessibilityLabel }: {
  children: ReactNode; style?: StyleProp<ViewStyle>; onPress?: () => void; accessibilityLabel?: string;
}) {
  const { colors } = useTheme();
  const { dark } = useTheme();
  const base = [styles.card, { backgroundColor: colors.surface, borderColor: dark ? colors.border : 'transparent' }, elevation(colors.shadow, 1), style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress}
      style={({ pressed }) => [base, pressed && { opacity: 0.9, transform: [{ scale: 0.99 }] }]}>
      {children}
    </Pressable>
  );
}

export function Chip({ label, selected, onPress, color }: { label: string; selected?: boolean; onPress?: () => void; color?: string }) {
  const { colors } = useTheme();
  const bg = selected ? (color ?? colors.primary) : colors.surface;
  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      disabled={!onPress}
      hitSlop={6}
      style={[styles.chip, { backgroundColor: bg, borderColor: selected ? bg : colors.border }]}
    >
      <Text style={{ color: selected ? '#fff' : colors.text, fontFamily: fonts.medium, fontSize: 13 }}>{label}</Text>
    </Pressable>
  );
}

export function ProgressBar({ value, color, height = 10, label }: { value: number; color?: string; height?: number; label?: string }) {
  const { colors } = useTheme();
  const pct = Math.max(0, Math.min(1, value));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityLabel={label}
      accessibilityValue={{ min: 0, max: 100, now: Math.round(pct * 100) }}
      style={{ height, borderRadius: height, backgroundColor: colors.surfaceAlt, overflow: 'hidden' }}
    >
      <View style={{ width: `${pct * 100}%`, height: '100%', backgroundColor: color ?? colors.primary, borderRadius: height }} />
    </View>
  );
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
      {Array.from({ length: count }).map((_, i) => <Skeleton key={i} height={height} style={{ borderRadius: radius.md }} />)}
    </View>
  );
}

export function EmptyState({ emoji = '🧭', title, message, action }: { emoji?: string; title: string; message?: string; action?: ReactNode }) {
  return (
    <View style={{ alignItems: 'center', padding: spacing.lg, gap: spacing.sm }}>
      <Text style={{ fontSize: 40 }} accessibilityElementsHidden importantForAccessibility="no">{emoji}</Text>
      <AppText variant="subheading" style={{ textAlign: 'center' }}>{title}</AppText>
      {message ? <AppText muted style={{ textAlign: 'center' }}>{message}</AppText> : null}
      {action}
    </View>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <EmptyState
      emoji="⚠️"
      title="Couldn't load this"
      message={message}
      action={onRetry ? <Button title="Try again" kind="outline" compact onPress={onRetry} /> : undefined}
    />
  );
}

export function Banner({ kind = 'info', children }: { kind?: 'info' | 'warning' | 'error' | 'success'; children: ReactNode }) {
  const { colors } = useTheme();
  const c = { info: colors.primary, warning: colors.warning, error: colors.danger, success: colors.success }[kind];
  return (
    <View accessibilityRole={kind === 'error' ? 'alert' : undefined}
      style={{ borderLeftWidth: 4, borderLeftColor: c, backgroundColor: colors.surface, padding: spacing.md, borderRadius: radius.sm }}>
      {typeof children === 'string' ? <AppText variant="caption">{children}</AppText> : children}
    </View>
  );
}

export function Row({ children, gap = spacing.sm, wrap, style }: { children: ReactNode; gap?: number; wrap?: boolean; style?: StyleProp<ViewStyle> }) {
  return <View style={[{ flexDirection: 'row', alignItems: 'center', gap, flexWrap: wrap ? 'wrap' : 'nowrap' }, style]}>{children}</View>;
}


// ---------- Hero header ----------
/** Gradient header with decorative orbs. Use as the first child of a padded={false} Screen. */
export function Hero({ eyebrow, title, subtitle, children, right }: {
  eyebrow?: string; title: string; subtitle?: string; children?: ReactNode; right?: ReactNode;
}) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient colors={colors.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={[styles.hero, { paddingTop: insets.top + spacing.md, paddingBottom: spacing.xl + spacing.md }]}>
      <View style={[styles.orb, { width: 220, height: 220, top: -80, right: -60, backgroundColor: 'rgba(255,255,255,0.08)' }]} />
      <View style={[styles.orb, { width: 140, height: 140, bottom: -50, left: -40, backgroundColor: 'rgba(255,107,74,0.22)' }]} />
      <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: spacing.md }}>
        <View style={{ flex: 1, gap: 4 }}>
          {eyebrow ? <AppText variant="label" color="rgba(255,255,255,0.8)">{eyebrow}</AppText> : null}
          <AppText variant="title" color="#fff">{title}</AppText>
          {subtitle ? <AppText color="rgba(255,255,255,0.88)">{subtitle}</AppText> : null}
        </View>
        {right}
      </View>
      {children}
    </LinearGradient>
  );
}

export function GradientCard({ children, warm, style, onPress, accessibilityLabel }: {
  children: ReactNode; warm?: boolean; style?: StyleProp<ViewStyle>; onPress?: () => void; accessibilityLabel?: string;
}) {
  const { colors } = useTheme();
  const body = (
    <LinearGradient colors={warm ? colors.warm : colors.hero} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
      style={[styles.card, { borderColor: 'transparent', overflow: 'hidden' }, style]}>
      <View style={[styles.orb, { width: 160, height: 160, top: -60, right: -40, backgroundColor: 'rgba(255,255,255,0.10)' }]} />
      {children}
    </LinearGradient>
  );
  const shadow = elevation(warm ? colors.accent : colors.shadow, 2);
  if (!onPress) return <View style={[shadow, { borderRadius: radius.lg }]}>{body}</View>;
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={accessibilityLabel}
      style={({ pressed }) => [shadow, { borderRadius: radius.lg, transform: [{ scale: pressed ? 0.98 : 1 }] }]}>
      {body}
    </Pressable>
  );
}

export function SectionHeader({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  const { colors } = useTheme();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: spacing.sm }}>
      <AppText variant="heading">{title}</AppText>
      {action ? (
        <Pressable onPress={onAction} accessibilityRole="button" hitSlop={12} style={{ minHeight: MIN_TOUCH, justifyContent: 'center' }}>
          <AppText variant="label" color={colors.primary}>{action}</AppText>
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

/** Square-ish tile used in quick-action grids. */
export function ActionTile({ icon, label, sub, color, onPress }: { icon: IconName; label: string; sub?: string; color?: string; onPress: () => void }) {
  return (
    <Card onPress={onPress} accessibilityLabel={label} style={{ flex: 1, minHeight: 120, justifyContent: 'space-between' }}>
      <IconBubble name={icon} color={color} />
      <View>
        <AppText variant="subheading">{label}</AppText>
        {sub ? <AppText variant="caption" muted>{sub}</AppText> : null}
      </View>
    </Card>
  );
}

export function StatCard({ label, value, icon, color }: { label: string; value: string | number; icon: IconName; color?: string }) {
  return (
    <Card style={{ flex: 1, minWidth: 140 }} accessibilityLabel={`${label}: ${value}`}>
      <IconBubble name={icon} color={color} size={18} />
      <AppText variant="title">{value}</AppText>
      <AppText variant="caption" muted>{label}</AppText>
    </Card>
  );
}

/** Tappable list row with optional icon, subtitle and trailing element. */
export function ListRow({ title, subtitle, icon, iconColor, right, onPress, accessibilityLabel }: {
  title: string; subtitle?: string; icon?: IconName; iconColor?: string; right?: ReactNode; onPress?: () => void; accessibilityLabel?: string;
}) {
  const { colors } = useTheme();
  return (
    <Pressable onPress={onPress} disabled={!onPress} accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={accessibilityLabel ?? [title, subtitle].filter(Boolean).join(', ')}
      style={({ pressed }) => [{ minHeight: 60, flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.sm,
        opacity: pressed ? 0.7 : 1 }]}>
      {icon ? <IconBubble name={icon} color={iconColor} size={18} /> : null}
      <View style={{ flex: 1 }}>
        <AppText variant="label">{title}</AppText>
        {subtitle ? <AppText variant="caption" muted numberOfLines={2}>{subtitle}</AppText> : null}
      </View>
      {right ?? (onPress ? <Ionicons name="chevron-forward" size={18} color={colors.textMuted} /> : null)}
    </Pressable>
  );
}

export function Badge({ label, tone = 'primary' }: { label: string; tone?: 'primary' | 'accent' | 'success' | 'warning' | 'danger' | 'muted' | 'glass' }) {
  const { colors } = useTheme();
  const c = { primary: colors.primary, accent: colors.accentText, success: colors.success, warning: colors.warning, danger: colors.danger, muted: colors.textMuted, glass: '#FFFFFF' }[tone];
  return (
    <View style={{ alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 3, borderRadius: radius.pill, backgroundColor: tone === 'glass' ? 'rgba(255,255,255,0.2)' : c + '1F' }}>
      <Text style={{ color: c, fontFamily: fonts.semibold, fontSize: 12 }}>{label}</Text>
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
      <Switch value={value} onValueChange={onChange} accessibilityLabel={label}
        trackColor={{ true: colors.primary, false: colors.border }} thumbColor="#fff" />
    </View>
  );
}

export function Divider() {
  const { colors } = useTheme();
  return <View style={{ height: StyleSheet.hairlineWidth, backgroundColor: colors.border }} />;
}

const styles = StyleSheet.create({
  hero: { padding: spacing.lg, paddingTop: spacing.lg, borderBottomLeftRadius: radius.xl, borderBottomRightRadius: radius.xl, gap: spacing.md, overflow: 'hidden' },
  orb: { position: 'absolute', borderRadius: 999 },
  button: { minHeight: 52, borderRadius: radius.md, paddingHorizontal: spacing.lg, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  input: { minHeight: 50, borderWidth: 1.5, borderRadius: radius.md, paddingHorizontal: spacing.md, fontFamily: fonts.regular, fontSize: 16 },
  card: { borderRadius: radius.lg, padding: spacing.md + 2, borderWidth: 1, gap: spacing.sm },
  compact: { minHeight: 44, paddingHorizontal: spacing.md },
  chip: { minHeight: 36, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, justifyContent: 'center' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { maxHeight: '70%', borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, paddingBottom: spacing.xl },
});
