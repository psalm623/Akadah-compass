import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { View } from 'react-native';
import { spacing } from '@/constants/theme';
import { usePlan } from '@/hooks/usePlan';
import { useTheme } from '@/hooks/useTheme';
import { AppText, Button, Card } from './ui';

/**
 * Wraps a premium feature. Shows children when the user has a paid plan,
 * or when `allowFree` is true (e.g. free uses remaining); otherwise shows an upgrade prompt.
 */
export function PremiumGate({
  children, feature, allowFree = false, message,
}: { children: ReactNode; feature: string; allowFree?: boolean; message?: string }) {
  const { isPremium } = usePlan();
  if (isPremium || allowFree) return <>{children}</>;
  return <UpgradePrompt feature={feature} message={message} />;
}

export function UpgradePrompt({ feature, message }: { feature: string; message?: string }) {
  const { colors } = useTheme();
  return (
    <Card style={{ alignItems: 'center', paddingVertical: spacing.lg }}>
      <AppText style={{ fontSize: 36 }} accessibilityElementsHidden>🔒</AppText>
      <AppText variant="heading" style={{ textAlign: 'center' }}>{feature} is a Premium feature</AppText>
      <AppText muted style={{ textAlign: 'center' }}>
        {message ?? 'Unlock all career matches, unlimited admission checks, the AI counsellor and your PDF report.'}
      </AppText>
      <View style={{ alignSelf: 'stretch', marginTop: spacing.sm }}>
        <Button title="Unlock Premium" kind="accent" onPress={() => router.push('/plans')} />
      </View>
      <AppText variant="caption" color={colors.textMuted}>From ₦1,000/month or ₦2,500 one-off</AppText>
    </Card>
  );
}
