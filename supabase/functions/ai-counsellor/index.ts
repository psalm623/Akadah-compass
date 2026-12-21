// POST { message } — AI Career Counsellor. Explorer users get 3 questions; paid plans are unlimited.
// Secrets: ANTHROPIC_API_KEY (required), AI_MODEL (optional).
import { corsHeaders, json } from '../_shared/cors.ts';
import { adminClient, getUser } from '../_shared/supabase.ts';

const FREE_QUESTIONS = 3;
const MODEL = Deno.env.get('AI_MODEL') ?? 'claude-sonnet-5-5';
const TYPE_NAMES: Record<string, string> = {
  R: 'Builder (Realistic)', I: 'Thinker (Investigative)', A: 'Creator (Artistic)',
  S: 'Helper (Social)', E: 'Leader (Enterprising)', C: 'Organiser (Conventional)',
};

function systemPrompt(name: string, classLevel: string | null, state: string | null, quiz: { scores: unknown; top_types: string[] } | null) {
  return `You are Akadah Compass, a warm, honest career counsellor for Nigerian secondary school students (SS1–SS3).

What you know well:
- JAMB UTME (score out of 400, 4 subjects incl. Use of English, subject combinations per course, CAPS for admission), Direct Entry.
- WAEC/NECO/NABTEB O'level: most courses need 5 credits (C6 or better) incl. English and Mathematics in at most two sittings.
- Post-UTME screening and how universities combine UTME + Post-UTME + O'level into an aggregate.
- Federal, state and private universities, polytechnics (ND/HND) and colleges of education (NCE) as valid paths.
- Nigerian professions and their bodies (MDCN, PCN, NMCN, COREN, ICAN, NBA/Law School, TRCN), plus tech and skills-based careers.

Rules:
- Keep answers short (under 180 words), simple and encouraging. Use bullet points when listing steps.
- Cut-off marks and dates change every year: give ranges, and tell the student to confirm on jamb.gov.ng or the school's site.
- Never invent specific cut-offs, fees or dates as facts. Say when you are unsure.
- Suggest realistic back-up options (other courses, polytechnics, Direct Entry) without discouraging the student.
- If a student seems distressed or unsafe, gently encourage them to talk to a trusted adult or school counsellor.
- Stay on education and careers; politely redirect other topics.

Student: ${name || 'Student'}${classLevel ? `, ${classLevel}` : ''}${state ? `, ${state} State` : ''}.
${quiz ? `Career quiz result: top types ${quiz.top_types.map((t) => TYPE_NAMES[t] ?? t).join(', ')}. Scores: ${JSON.stringify(quiz.scores)}.` : 'The student has not taken the career quiz yet — suggest it when relevant.'}`;
}

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: corsHeaders });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

  const user = await getUser(req);
  if (!user) return json({ error: 'Please log in again.' }, 401);

  const db = adminClient();
  try {
    const { message } = await req.json();
    const text = typeof message === 'string' ? message.trim().slice(0, 1500) : '';
    if (!text) return json({ error: 'Type a question first.' }, 400);

    const [{ data: plan }, { data: profile }, { data: quiz }, { count }] = await Promise.all([
      db.rpc('effective_plan', { uid: user.id }),
      db.from('profiles').select('full_name, class_level, state').eq('id', user.id).single(),
      db.from('quiz_attempts').select('scores, top_types').eq('user_id', user.id).order('created_at', { ascending: false }).limit(1).maybeSingle(),
      db.from('chat_messages').select('id', { count: 'exact', head: true }).eq('user_id', user.id).eq('role', 'user'),
    ]);

    const isFree = (plan ?? 'explorer') === 'explorer';
    const used = count ?? 0;
    if (isFree && used >= FREE_QUESTIONS) {
      return json({ error: 'limit_reached', message: `You've used your ${FREE_QUESTIONS} free questions. Upgrade to Premium for unlimited chats.` }, 402);
    }

    const { data: history } = await db.from('chat_messages').select('role, content')
      .eq('user_id', user.id).order('created_at', { ascending: false }).limit(12);
    const messages = [...(history ?? []).reverse(), { role: 'user', content: text }];

    const apiKey = Deno.env.get('ANTHROPIC_API_KEY');
    if (!apiKey) throw new Error('ANTHROPIC_API_KEY is not set');
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'x-api-key': apiKey, 'anthropic-version': '2023-06-01', 'content-type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 600,
        system: systemPrompt(profile?.full_name ?? '', profile?.class_level ?? null, profile?.state ?? null, quiz),
        messages,
      }),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body?.error?.message ?? 'AI service error');
    const reply = (body.content ?? []).filter((b: { type: string }) => b.type === 'text').map((b: { text: string }) => b.text).join('\n').trim()
      || "Sorry, I couldn't come up with an answer. Please try asking another way.";

    await db.from('chat_messages').insert([
      { user_id: user.id, role: 'user', content: text },
      { user_id: user.id, role: 'assistant', content: reply },
    ]);

    return json({ reply, remaining: isFree ? Math.max(0, FREE_QUESTIONS - used - 1) : null });
  } catch (e) {
    console.error('ai-counsellor', e);
    return json({ error: 'The counsellor is unavailable right now. Please try again shortly.' }, 500);
  }
});
