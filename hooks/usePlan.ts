import { useAuth } from '@/stores/auth';

/** Effective plan (a student whose parent has Parent Plus gets Premium features). */
export function usePlan() {
  const plan = useAuth((s) => s.effectivePlan);
  const refresh = useAuth((s) => s.refreshProfile);
  return { plan, isPremium: plan !== 'explorer', isParentPlus: plan === 'parent_plus', refresh };
}
