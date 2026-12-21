// POST { reference } — verify a Paystack transaction for the signed-in user and upgrade their plan.
import { corsHeaders, json } from '../_shared/cors.ts';
import { adminClient, getUser } from '../_shared/supabase.ts';
import { applyTransaction, fetchPaystackTx } from '../_shared/payments.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const user = await getUser(req);
  if (!user) return json({ error: 'Please log in again.' }, 401);

  try {
    const { reference } = await req.json();
    if (typeof reference !== 'string' || !reference) return json({ error: 'Missing payment reference' }, 400);

    const tx = await fetchPaystackTx(reference);
    const result = await applyTransaction(adminClient(), tx, user.id);
    if (result.status !== 'success') return json({ error: 'Payment was not successful.', ...result }, 402);
    return json(result);
  } catch (e) {
    console.error('verify-payment', e);
    return json({ error: (e as Error).message }, 400);
  }
});
