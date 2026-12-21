import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import { RIASEC, RIASEC_ORDER } from '@/constants/data';
import type { Career, QuizAttempt, RiasecScores, RiasecType } from '@/types';

const esc = (s: unknown) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));

export interface ReportInput {
  name: string;
  classLevel: string | null;
  attempt: QuizAttempt;
  max: RiasecScores;
  careers: (Career & { match: number })[];
  check: { course?: { name: string; jamb_subjects: string }; jamb_score: number; result: any } | null;
}

function roadmap(classLevel: string | null) {
  const steps = [
    ['SS1–SS2', 'Choose the right subjects for your target course and build strong grades in English & Mathematics.'],
    ['SS2', 'Explore careers: talk to mentors, attend career days, research universities and their cut-offs.'],
    ['SS3 (Term 1)', 'Register for JAMB UTME with the correct subject combination. Practise past questions and CBT.'],
    ['SS3 (Term 2–3)', 'Write UTME and WAEC/NECO. Aim for credits in all required subjects in one sitting.'],
    ['After UTME', 'Watch for Post-UTME forms, prepare for screening, and monitor JAMB CAPS for admission.'],
  ];
  return steps.map(([when, what]) => `<tr><td class="when">${when}</td><td>${what}${classLevel && when.includes(classLevel) ? ' <b>← you are here</b>' : ''}</td></tr>`).join('');
}

export function buildReportHtml(r: ReportInput) {
  const [t1, t2] = r.attempt.top_types as RiasecType[];
  const bars = RIASEC_ORDER.map((t) => {
    const pct = r.max[t] ? Math.round((r.attempt.scores[t] / r.max[t]) * 100) : 0;
    return `<div class="bar"><span>${RIASEC[t].name}</span><div class="track"><div class="fill" style="width:${pct}%;background:${RIASEC[t].color}"></div></div><b>${pct}%</b></div>`;
  }).join('');
  const careers = r.careers.slice(0, 5).map((c) => `
    <div class="career"><h3>${esc(c.name)} <span class="match">${c.match}% match</span></h3>
    <p>${esc(c.description)}</p>
    ${(c.courses ?? []).map((co) => `<p><b>Course:</b> ${esc(co.name)}<br/><b>JAMB subjects:</b> ${esc(co.jamb_subjects)}</p>`).join('')}
    </div>`).join('');
  const check = r.check ? `
    <h2>Admission check</h2>
    <p><b>Course:</b> ${esc(r.check.course?.name)} · <b>JAMB score:</b> ${r.check.jamb_score}</p>
    <p><b>O'level:</b> ${r.check.result.olevel_ok ? 'Requirements met ✅' : `Missing: ${esc((r.check.result.missing ?? []).join(', ') || 'additional credits')}`}</p>
    <p><b>Safe:</b> ${esc((r.check.result.safe ?? []).join(', ') || '—')}</p>
    <p><b>Possible:</b> ${esc((r.check.result.possible ?? []).join(', ') || '—')}</p>
    <p><b>Reach:</b> ${esc((r.check.result.reach ?? []).join(', ') || '—')}</p>
    ${r.check.result.backups?.length ? `<p><b>Back-up courses:</b> ${esc(r.check.result.backups.join(', '))}</p>` : ''}
    <p class="note">Cut-offs change yearly; Post-UTME and O'level also count. Confirm with JAMB and each university.</p>` : '';

  return `<!DOCTYPE html><html><head><meta charset="utf-8"/><meta name="viewport" content="width=device-width"/>
<style>
  body{font-family:-apple-system,Roboto,Helvetica,sans-serif;color:#14163A;margin:32px;}
  .hero{background:#3B3FD8;color:#fff;padding:24px;border-radius:16px}
  .hero h1{margin:0 0 4px} .hero p{margin:4px 0;opacity:.9}
  h2{color:#3B3FD8;border-bottom:3px solid #FF6B4A;padding-bottom:4px;margin-top:28px}
  .bar{display:flex;align-items:center;gap:8px;margin:6px 0}.bar span{width:90px}
  .track{flex:1;height:12px;background:#EEF0FF;border-radius:6px;overflow:hidden}.fill{height:100%}
  .career{border:1px solid #C9CCF0;border-radius:12px;padding:12px 16px;margin:10px 0;page-break-inside:avoid}
  .career h3{margin:0}.match{color:#C8401F;font-size:14px}
  table{width:100%;border-collapse:collapse}td{padding:8px;border-bottom:1px solid #EEF0FF;vertical-align:top}.when{font-weight:bold;width:120px;color:#3B3FD8}
  .note{font-size:12px;color:#4A4E7A}footer{margin-top:32px;font-size:11px;color:#4A4E7A;text-align:center}
</style></head><body>
  <div class="hero"><h1>${esc(r.name)}'s Career Report</h1>
  <p>${r.classLevel ? esc(r.classLevel) + ' · ' : ''}Generated ${new Date().toDateString()}</p>
  <p style="font-size:20px"><b>${RIASEC[t1].name} + ${RIASEC[t2].name}</b></p><p>${RIASEC[t1].blurb} ${RIASEC[t2].blurb}</p></div>
  <h2>Personality profile</h2>${bars}
  <h2>Top career matches</h2>${careers}
  ${check}
  <h2>Your roadmap</h2><table>${roadmap(r.classLevel)}</table>
  <footer>Akadah Compass · This report is guidance, not a guarantee of admission.</footer>
</body></html>`;
}

export async function shareReport(input: ReportInput) {
  const { uri } = await Print.printToFileAsync({ html: buildReportHtml(input) });
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, { mimeType: 'application/pdf', dialogTitle: 'Share your career report', UTI: 'com.adobe.pdf' });
  }
  return uri;
}
