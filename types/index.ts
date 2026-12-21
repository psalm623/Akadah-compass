export type Role = 'student' | 'parent' | 'counsellor' | 'admin';
export type Plan = 'explorer' | 'premium' | 'parent_plus' | 'school';
export type ClassLevel = 'SS1' | 'SS2' | 'SS3';
export type RiasecType = 'R' | 'I' | 'A' | 'S' | 'E' | 'C';
export type RiasecScores = Record<RiasecType, number>;

export interface Profile {
  id: string;
  full_name: string | null;
  role: Role;
  school_id: string | null;
  class_level: ClassLevel | null;
  state: string | null;
  phone: string | null;
  plan: Plan;
  plan_expires_at: string | null;
  link_code: string | null;
  checklist: Record<string, boolean> | null;
  created_at: string;
}

export interface QuizQuestion {
  id: number;
  text: string;
  riasec_type: RiasecType;
  order: number;
}

export interface QuizAttempt {
  id: string;
  user_id: string;
  answers: Record<string, number>;
  scores: RiasecScores;
  top_types: RiasecType[];
  created_at: string;
}

export interface OlevelRequirements {
  /** Subjects that must be credit (C6 or better). */
  required: string[];
  /** Pick N more credits from this list. */
  any_of?: { count: number; subjects: string[] };
  min_credits?: number;
}

export interface Course {
  id: number;
  name: string;
  faculty: string;
  jamb_subjects: string;
  olevel_requirements: OlevelRequirements;
}

export interface Career {
  id: number;
  name: string;
  slug: string;
  riasec_code: string;
  description: string;
  salary_range: string;
  video_url: string | null;
  is_degree_required: boolean;
  courses?: Course[];
}

export interface University {
  id: number;
  name: string;
  type: 'federal' | 'state' | 'private';
  state: string;
  website: string | null;
}

export interface UniversityCourse {
  university_id: number;
  course_id: number;
  cutoff_mark: number;
  year: number;
  university?: University;
}

export interface AdmissionEvent {
  id: number;
  title: string;
  date: string;
  type: 'jamb' | 'mock' | 'post_utme' | 'admission_list' | 'waec' | 'other';
  description: string | null;
}

export interface Mentor {
  id: string;
  user_id: string | null;
  name: string;
  profession: string;
  bio: string;
  years_experience: number;
  rate: number;
  is_active: boolean;
}

export interface ChatMessage {
  id: string;
  user_id: string;
  role: 'user' | 'assistant';
  content: string;
  created_at: string;
}
