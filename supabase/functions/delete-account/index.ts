// POST { confirm: "DELETE" } — permanently delete the signed-in user's account and personal data.
import { corsHeaders, json } from '../_shared/cors.ts';
import { adminClient, getUser } from '../_shared/supabase.ts';

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const user = await getUser(req);
  if (!user) return json({ error: 'Please log in again.' }, 401);

  const { confirm } = await req.json().catch(() => ({}));
  if (confirm !== 'DELETE') return json({ error: 'Confirmation text did not match.' }, 400);

  const db = adminClient();
  try {
    const { data: profile } = await db.from('profiles').select('role').eq('id', user.id).maybeSingle();

    // Detach payments (kept for accounting) before the cascade, so nothing personal remains on them.
    await db.from('payments').update({ user_id: null, raw: null }).eq('user_id', user.id);

    // Deleting the auth user cascades to compass.profiles and all linked personal data.
    const { error } = await db.auth.admin.deleteUser(user.id);
    if (error) throw error;

    await db.from('account_deletions').insert({ role: profile?.role ?? null, source: 'app' });
    return json({ ok: true });
  } catch (e) {
    console.error('delete-account', e);
    return json({ error: 'We could not delete your account. Please try again or contact support.' }, 500);
  }
});
