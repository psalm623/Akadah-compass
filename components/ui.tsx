import { useEffect, useState, type ReactNode } from 'react';
import {
  ActivityIndicator, FlatList, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View,
  type PressableProps, type StyleProp, type TextInputProps, type TextProps, type ViewStyle,
} from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { fonts, MIN_TOUCH, radius, spacing } from '@/constants/theme';
import { useIsOnline } from '@/hooks/useNetwork';
import { useTheme } from '@/hooks/useTheme';

// ---------- Text ----------
type Variant = 'title' | 'heading' | 'subheading' | 'body' | 'caption' | 'label';
const variantStyle: Record<Variant, { fontFamily: string; fontSize: number; lineHeight: number }> = {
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
      accessibilityRole={variant === 'title' || variant === 'heading' ? 'header' : undefined}
      style={[variantStyle[variant], { color: color ?? (muted ? colors.textMuted : colors.text) }, style]}
      {...rest}
    />
  );
}

// ---------- Screen ----------
export function Screen({
  children, scroll = true, padded = true, onRefresh, refreshing = false, edges = ['top'],
}: {
  children: ReactNode; scroll?: boolean; padded?: boolean; onRefresh?: () => void; refreshing?: boolean;
  edges?: ('top' | 'bottom')[];
}) {
  const { colors } = useTheme();
  const pad = padded ? { padding: spacing.md, gap: spacing.md } : undefined;
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }} edges={edges}>
      <OfflineBanner />
      {scroll ? (
        <ScrollView
          contentContainerStyle={[pad, { paddingBottom: spacing.xl }]}
          keyboardShouldPersistTaps="handled"
          refreshControl={onRefresh ? <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.primary} /> : undefined}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[{ flex: 1 }, pad]}>{children}</View>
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
type ButtonKind = 'primary' | 'accent' | 'outline' | 'ghost' | 'danger';
export function Button({
  title, onPress, kind = 'primary', loading, disabled, icon, style, accessibilityHint, compact,
}: {
  title: string; onPress?: PressableProps['onPress']; kind?: ButtonKind; loading?: boolean; disabled?: boolean;
  icon?: ReactNode; style?: StyleProp<ViewStyle>; accessibilityHint?: string; compact?: boolean;
}) {
  const { colors } = useTheme();
  const bg = { primary: colors.primary, accent: colors.accent, outline: 'transparent', ghost: 'transparent', danger: colors.danger }[kind];
  const fg = { primary: colors.onPrimary, accent: '#14163A', outline: colors.primary, ghost: colors.primary, danger: '#fff' }[kind];
  const isDisabled = disabled || loading;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: !!isDisabled, busy: !!loading }}
      disabled={isDisabled}
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        compact && { paddingHorizontal: spacing.md, alignSelf: 'flex-start' },
        { backgroundColor: bg, borderColor: kind === 'outline' ? colors.primary : 'transparent', opacity: isDisabled ? 0.55 : pressed ? 0.85 : 1 },
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={fg} /> : (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: spacing.sm }}>
          {icon}
          <Text style={{ color: fg, fontFamily: fonts.semibold, fontSize: 16 }} maxFontSizeMultiplier={1.4}>{title}</Text>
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
  const base = [styles.card, { backgroundColor: colors.surface, borderColor: colors.border }, style];
  if (!onPress) return <View style={base}>{children}</View>;
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel} onPress={onPress}
      style={({ pressed }) => [base, pressed && { opacity: 0.85 }]}>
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

const styles = StyleSheet.create({
  button: { minHeight: 50, borderRadius: radius.md, paddingHorizontal: spacing.lg, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  input: { minHeight: 50, borderWidth: 1.5, borderRadius: radius.md, paddingHorizontal: spacing.md, fontFamily: fonts.regular, fontSize: 16 },
  card: { borderRadius: radius.lg, padding: spacing.md, borderWidth: 1, gap: spacing.sm },
  chip: { minHeight: 36, paddingHorizontal: 14, borderRadius: radius.pill, borderWidth: 1, justifyContent: 'center' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)' },
  sheet: { maxHeight: '70%', borderTopLeftRadius: radius.lg, borderTopRightRadius: radius.lg, paddingBottom: spacing.xl },
});
