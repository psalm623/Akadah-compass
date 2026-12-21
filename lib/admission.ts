import { CREDIT_GRADES, type OlevelGrade } from '@/constants/data';
import type { OlevelRequirements, University } from '@/types';

export interface OlevelEntry {
  subject: string;
  grade: OlevelGrade;
}

export interface OlevelCheck {
  ok: boolean;
  missingRequired: string[];
  anyOfNeeded: number;
  anyOfOptions: string[];
  creditCount: number;
  minCredits: number;
}

const isCredit = (g: OlevelGrade) => CREDIT_GRADES.includes(g);

export function checkOlevel(entries: OlevelEntry[], req: OlevelRequirements): OlevelCheck {
  const credits = new Set(entries.filter((e) => isCredit(e.grade)).map((e) => e.subject.toLowerCase()));
  const missingRequired = req.required.filter((s) => !credits.has(s.toLowerCase()));

  let anyOfNeeded = 0;
  let anyOfOptions: string[] = [];
  if (req.any_of) {
    const remaining = req.any_of.subjects.filter((s) => !req.required.some((r) => r.toLowerCase() === s.toLowerCase()));
    const have = remaining.filter((s) => credits.has(s.toLowerCase())).length;
    anyOfNeeded = Math.max(0, req.any_of.count - have);
    anyOfOptions = remaining.filter((s) => !credits.has(s.toLowerCase()));
  }
  const minCredits = req.min_credits ?? 5;
  return {
    ok: missingRequired.length === 0 && anyOfNeeded === 0 && credits.size >= minCredits,
    missingRequired,
    anyOfNeeded,
    anyOfOptions,
    creditCount: credits.size,
    minCredits,
  };
}

export type Band = 'safe' | 'possible' | 'reach';

export function bandFor(score: number, cutoff: number): Band {
  if (score >= cutoff + 20) return 'safe';
  if (score >= cutoff) return 'possible';
  return 'reach';
}

export interface BandedUniversity {
  university: University;
  cutoff: number;
  year: number;
  band: Band;
}

export function groupByBand(score: number, rows: { cutoff_mark: number; year: number; university: University }[]) {
  const groups: Record<Band, BandedUniversity[]> = { safe: [], possible: [], reach: [] };
  for (const r of rows) {
    const band = bandFor(score, r.cutoff_mark);
    groups[band].push({ university: r.university, cutoff: r.cutoff_mark, year: r.year, band });
  }
  for (const k of Object.keys(groups) as Band[]) groups[k].sort((a, b) => b.cutoff - a.cutoff);
  return groups;
}

export const BAND_INFO: Record<Band, { label: string; hint: string }> = {
  safe: { label: 'Safe', hint: 'Your score is 20+ above the cut-off' },
  possible: { label: 'Possible', hint: 'At or within 20 marks above the cut-off' },
  reach: { label: 'Reach', hint: 'Below the cut-off — consider a back-up' },
};
