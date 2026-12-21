import { supabase } from '@/lib/supabase';
import type { AdmissionEvent, Career, Course, QuizAttempt, QuizQuestion } from '@/types';

const unwrap = <T,>({ data, error }: { data: T | null; error: unknown }) => {
  if (error) throw error;
  return data as T;
};

export async function getQuestions() {
  return unwrap<QuizQuestion[]>(await supabase.from('quiz_questions').select('*').order('order'));
}

/** Careers with their linked courses (nested via career_courses). */
export async function getCareers(): Promise<Career[]> {
  const rows = unwrap<any[]>(
    await supabase.from('careers').select('*, career_courses(courses(*))').order('name')
  );
  return rows.map(({ career_courses, ...c }) => ({
    ...c,
    courses: (career_courses ?? []).map((cc: { courses: Course }) => cc.courses).filter(Boolean),
  }));
}

export async function getCareer(slug: string) {
  const all = await getCareers();
  return all.find((c) => c.slug === slug) ?? null;
}

export async function getCourses() {
  return unwrap<Course[]>(await supabase.from('courses').select('*').order('name'));
}

export async function getLatestAttempt(userId: string) {
  return unwrap<QuizAttempt | null>(
    await supabase.from('quiz_attempts').select('*').eq('user_id', userId).order('created_at', { ascending: false }).limit(1).maybeSingle()
  );
}

export async function getAttempts(userId: string) {
  return unwrap<QuizAttempt[]>(
    await supabase.from('quiz_attempts').select('*').eq('user_id', userId).order('created_at', { ascending: false })
  );
}

export async function getUpcomingEvents(limit?: number) {
  const today = new Date().toISOString().slice(0, 10);
  let q = supabase.from('admission_events').select('*').gte('date', today).order('date');
  if (limit) q = q.limit(limit);
  return unwrap<AdmissionEvent[]>(await q);
}

export async function getUniversitiesForCourse(courseId: number) {
  return unwrap<any[]>(
    await supabase.from('university_courses')
      .select('cutoff_mark, year, is_verified, university:universities(*)')
      .eq('course_id', courseId)
      .order('cutoff_mark', { ascending: false })
  );
}

export async function getLatestCheck(userId: string) {
  return unwrap<any | null>(
    await supabase.from('admission_checks').select('*, course:courses(name, jamb_subjects)')
      .eq('user_id', userId).order('created_at', { ascending: false }).limit(1).maybeSingle()
  );
}

export async function countChecks(userId: string) {
  const { count, error } = await supabase.from('admission_checks').select('id', { count: 'exact', head: true }).eq('user_id', userId);
  if (error) throw error;
  return count ?? 0;
}

/** Merge keys into the profile's checklist. */
export async function markChecklist(userId: string, current: Record<string, boolean> | null, patch: Record<string, boolean>) {
  const { error } = await supabase.from('profiles').update({ checklist: { ...(current ?? {}), ...patch } }).eq('id', userId);
  if (error) throw error;
}
