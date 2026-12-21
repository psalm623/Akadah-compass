import { useState } from 'react';
import { AppText, Banner, Button, Card, Input, Screen } from '@/components/ui';
import { usePlan } from '@/hooks/usePlan';
import { friendlyError } from '@/lib/supabase';
import { useAuth } from '@/stores/auth';

export default function DeleteAccount() {
  const { profile, deleteAccount } = useAuth();
  const { isPremium } = usePlan();
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isParent = profile?.role === 'parent';

  const submit = async () => {
    setBusy(true); setError(null);
    try {
      await deleteAccount(); // on success the auth guard sends the user back to the welcome screen
    } catch (e) {
      setError(friendlyError(e));
      setBusy(false);
    }
  };

  return (
    <Screen edges={[]}>
      <AppText variant="heading">Permanently delete your account</AppText>
      <Card>
        <AppText variant="subheading">This will delete:</AppText>
        <AppText>• Your profile and login</AppText>
        {isParent ? (
          <AppText>• Your links to your children (their own accounts are not affected)</AppText>
        ) : (
          <>
            <AppText>• Your quiz results and career matches</AppText>
            <AppText>• Your admission checks and checklist progress</AppText>
            <AppText>• Your AI counsellor chats</AppText>
            <AppText>• Your mentor bookings and parent links</AppText>
          </>
        )}
        <AppText variant="caption" muted>
          Payment records are kept for accounting, with your name and details removed. Reminders on this phone are cancelled.
        </AppText>
      </Card>
      {isPremium && <Banner kind="warning">You have an active paid plan. Deleting your account ends it, and it can't be refunded or restored.</Banner>}
      <Banner kind="error">This cannot be undone.</Banner>
      <Input label='Type DELETE to confirm' value={confirm} onChangeText={setConfirm} autoCapitalize="characters" autoCorrect={false} />
      {error && <Banner kind="error">{error}</Banner>}
      <Button title="Delete my account forever" kind="danger" disabled={confirm.trim() !== 'DELETE'} loading={busy} onPress={submit} />
    </Screen>
  );
}
