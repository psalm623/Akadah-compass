import type { SupabaseClient } from 'jsr:@supabase/supabase-js@2';

/** Server-side price list. The app's displayed prices are never trusted. Amounts in naira. */
export const PLAN_OPTIONS: Record<string, { plan: 'premium' | 'parent_plus'; amount: number; days: number | null }> = {
  premium_oneoff: { plan: 'premium', amount: 2500, days: null },   // never expires
  premium_monthly: { plan: 'premium', amount: 1000, days: 30 },
  parent_plus_yearly: { plan: 'parent_plus', amount: 5000, days: 365 },
};

export interface PaystackTx {
  status: string;              // "success" | "failed" | "abandoned" ...
  reference: string;
  amount: number;              // kobo
  currency: string;
  metadata?: { user_id?: string; plan_option?: string } | string | null;
}

export async function fetchPaystackTx(reference: string): Promise<PaystackTx> {
  const secret = Deno.env.get('PAYSTACK_SECRET_KEY');
  if (!secret) throw new Error('PAYSTACK_SECRET_KEY is not set');
  const res = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${secret}` },
  });
  const body = await res.json();
  if (!res.ok || !body.status) throw new Error(body.message ?? 'Paystack verification failed');
  return body.data as PaystackTx;
}

function readMeta(tx: PaystackTx) {
  const m = typeof tx.metadata === 'string' ? JSON.parse(tx.metadata || '{}') : tx.metadata ?? {};
  return m as { user_id?: string; plan_option?: string };
}

/**
 * Record a Paystack transaction and, if it succeeded with the right amount, upgrade the plan.
 * Idempotent: safe to call from both verify-payment and the webhook.
 */
export async function applyTransaction(db: SupabaseClient, tx: PaystackTx, expectedUserId?: string) {
  const meta = readMeta(tx);
  const userId = meta.user_id;
  const option = meta.plan_option ? PLAN_OPTIONS[meta.plan_option] : undefined;

  if (!userId || !option) throw new Error('Transaction is missing user or plan metadata');
  if (expectedUserId && expectedUserId !== userId) throw new Error('This payment belongs to a different user');

  const paidNaira = tx.amount / 100;
  const valid = tx.status === 'success' && tx.currency === 'NGN' && paidNaira >= option.amount;
  const status = tx.status === 'success' ? (valid ? 'success' : 'failed') : (tx.status === 'abandoned' ? 'abandoned' : 'failed');

  const { data: existing } = await db.from('payments').select('status').eq('reference', tx.reference).maybeSingle();
  const alreadyApplied = existing?.status === 'success';

  await db.from('payments').upsert(
    { user_id: userId, plan: option.plan, amount: paidNaira, reference: tx.reference, provider: 'paystack', status, raw: tx },
    { onConflict: 'reference' },
  );

  if (status === 'success' && !alreadyApplied) {
    const { data: profile } = await db.from('profiles').select('plan, plan_expires_at').eq('id', userId).single();
    let expires: string | null = null;
    if (option.days) {
      // extend from the current expiry if the same plan is still active
      const current = profile?.plan === option.plan && profile?.plan_expires_at ? new Date(profile.plan_expires_at) : new Date();
      const start = current > new Date() ? current : new Date();
      expires = new Date(start.getTime() + option.days * 86400_000).toISOString();
    }
    const { error } = await db.from('profiles').update({ plan: option.plan, plan_expires_at: expires }).eq('id', userId);
    if (error) throw error;
  }
  return { status, plan: option.plan };
}
