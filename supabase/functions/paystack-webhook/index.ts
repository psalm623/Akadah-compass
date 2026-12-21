// Paystack webhook: async confirmation of payments (e.g. if the app closed before verify-payment ran).
// Set the webhook URL in Paystack Dashboard → Settings → API Keys & Webhooks:
//   https://<project-ref>.supabase.co/functions/v1/paystack-webhook
// Deploy with --no-verify-jwt (Paystack doesn't send a Supabase JWT); we verify Paystack's signature instead.
import { adminClient } from '../_shared/supabase.ts';
import { applyTransaction, fetchPaystackTx } from '../_shared/payments.ts';

async function hmacSha512Hex(key: string, body: string) {
  const k = await crypto.subtle.importKey('raw', new TextEncoder().encode(key), { name: 'HMAC', hash: 'SHA-512' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', k, new TextEncoder().encode(body));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

Deno.serve(async (req) => {
  if (req.method !== 'POST') return new Response('Method not allowed', { status: 405 });

  const raw = await req.text();
  const signature = req.headers.get('x-paystack-signature') ?? '';
  const expected = await hmacSha512Hex(Deno.env.get('PAYSTACK_SECRET_KEY') ?? '', raw);
  if (!timingSafeEqual(signature, expected)) return new Response('Invalid signature', { status: 401 });

  try {
    const event = JSON.parse(raw);
    if (event.event === 'charge.success') {
      // Re-fetch from Paystack rather than trusting the payload's amount.
      const tx = await fetchPaystackTx(event.data.reference);
      await applyTransaction(adminClient(), tx);
    }
  } catch (e) {
    console.error('paystack-webhook', e);
    // Still 200 so Paystack doesn't retry forever on a malformed/foreign transaction; errors are logged.
  }
  return new Response('ok', { status: 200 });
});
