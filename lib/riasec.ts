import { RIASEC_ORDER } from '@/constants/data';
import type { Career, QuizQuestion, RiasecScores, RiasecType } from '@/types';

export function emptyScores(): RiasecScores {
  return { R: 0, I: 0, A: 0, S: 0, E: 0, C: 0 };
}

/** Sum 0–3 answers per RIASEC type. */
export function scoreQuiz(questions: QuizQuestion[], answers: Record<string, number>): RiasecScores {
  const scores = emptyScores();
  for (const q of questions) scores[q.riasec_type] += answers[q.id] ?? 0;
  return scores;
}

/** Max possible score per type, for drawing bars. */
export function maxScores(questions: QuizQuestion[]): RiasecScores {
  const max = emptyScores();
  for (const q of questions) max[q.riasec_type] += 3;
  return max;
}

/** Types ranked by score; ties broken by RIASEC order for stability. */
export function rankTypes(scores: RiasecScores): RiasecType[] {
  return [...RIASEC_ORDER].sort((a, b) => scores[b] - scores[a] || RIASEC_ORDER.indexOf(a) - RIASEC_ORDER.indexOf(b));
}

const LETTER_WEIGHTS = [3, 2, 1];

/**
 * Weighted match between student's scores and a career's RIASEC code (e.g. "IRC").
 * Each letter contributes weight × (student's normalised score for that type).
 * Result is 0–100.
 */
export function careerMatch(scores: RiasecScores, max: RiasecScores, riasecCode: string): number {
  const letters = riasecCode.toUpperCase().slice(0, 3).split('') as RiasecType[];
  let total = 0;
  let possible = 0;
  letters.forEach((t, i) => {
    const w = LETTER_WEIGHTS[i] ?? 0;
    const norm = max[t] > 0 ? scores[t] / max[t] : 0;
    total += w * norm;
    possible += w;
  });
  return possible ? Math.round((total / possible) * 100) : 0;
}

export function rankCareers<T extends Career>(careers: T[], scores: RiasecScores, max: RiasecScores) {
  return careers
    .map((c) => ({ ...c, match: careerMatch(scores, max, c.riasec_code) }))
    .sort((a, b) => b.match - a.match);
}
