import type { IconName } from '@/components/ui';
import { EVENT_TYPE_LABEL, NIGERIAN_STATES } from '@/constants/data';

export type FieldType = 'text' | 'multiline' | 'number' | 'boolean' | 'select' | 'json' | 'date' | 'url';

export interface Field {
  key: string;
  label: string;
  type: FieldType;
  required?: boolean;
  options?: readonly { label: string; value: string }[];
  hint?: string;
  placeholder?: string;
  default?: unknown;
  /** Return an error message, or null when valid. */
  validate?: (v: any) => string | null;
}

export interface EntityConfig {
  key: string;
  table: string;
  title: string;
  singular: string;
  icon: IconName;
  color: string;
  /** Columns to select for the list (must include id). */
  listSelect: string;
  orderBy: string;
  titleOf: (row: any) => string;
  subtitleOf: (row: any) => string;
  searchKeys: string[];
  fields: Field[];
  /** Extra UI on the edit screen (handled in the editor). */
  extras?: ('career_courses')[];
}

const opts = (xs: readonly string[]) => xs.map((x) => ({ label: x, value: x }));

export const ENTITIES: Record<string, EntityConfig> = {
  careers: {
    key: 'careers', table: 'careers', title: 'Careers', singular: 'career', icon: 'briefcase', color: '#3B3FD8',
    listSelect: 'id, name, slug, riasec_code', orderBy: 'name',
    titleOf: (r) => r.name, subtitleOf: (r) => `${r.riasec_code} · /${r.slug}`, searchKeys: ['name', 'slug'],
    extras: ['career_courses'],
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'slug', label: 'Slug', type: 'text', required: true, hint: 'Lowercase, dashes only, e.g. medical-doctor',
        validate: (v) => (/^[a-z0-9-]+$/.test(v ?? '') ? null : 'Use lowercase letters, numbers and dashes only.') },
      { key: 'riasec_code', label: 'RIASEC code', type: 'text', required: true, hint: '1–3 letters from R I A S E C, most important first',
        validate: (v) => (/^[RIASEC]{1,3}$/.test((v ?? '').toUpperCase()) ? null : 'Use 1–3 of the letters R, I, A, S, E, C.') },
      { key: 'description', label: 'Description', type: 'multiline', required: true },
      { key: 'salary_range', label: 'Salary range', type: 'text', placeholder: '₦150,000 – ₦800,000/month' },
      { key: 'video_url', label: 'Video URL', type: 'url', placeholder: 'https://youtube.com/watch?v=…' },
      { key: 'is_degree_required', label: 'Degree usually required', type: 'boolean', default: true },
    ],
  },
  courses: {
    key: 'courses', table: 'courses', title: 'Courses', singular: 'course', icon: 'book', color: '#14866D',
    listSelect: 'id, name, faculty', orderBy: 'name',
    titleOf: (r) => r.name, subtitleOf: (r) => r.faculty, searchKeys: ['name', 'faculty'],
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'faculty', label: 'Faculty', type: 'text', required: true },
      { key: 'jamb_subjects', label: 'JAMB subject combination', type: 'multiline', required: true, placeholder: 'English, Mathematics, Physics, Chemistry' },
      { key: 'olevel_requirements', label: "O'level requirements (JSON)", type: 'json', required: true,
        default: { required: ['English Language', 'Mathematics'], any_of: { count: 3, subjects: [] }, min_credits: 5 },
        hint: '"required": credits needed · "any_of": pick N from a list · "min_credits": total credits',
        validate: (v) => (v && Array.isArray(v.required) ? null : 'Must be an object with a "required" list.') },
    ],
  },
  universities: {
    key: 'universities', table: 'universities', title: 'Universities', singular: 'university', icon: 'business', color: '#B0388F',
    listSelect: 'id, name, type, state', orderBy: 'name',
    titleOf: (r) => r.name, subtitleOf: (r) => `${r.type} · ${r.state}`, searchKeys: ['name', 'state'],
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'type', label: 'Type', type: 'select', required: true, options: opts(['federal', 'state', 'private']), default: 'federal' },
      { key: 'state', label: 'State', type: 'select', required: true, options: opts(NIGERIAN_STATES) },
      { key: 'website', label: 'Website', type: 'url' },
    ],
  },
  events: {
    key: 'events', table: 'admission_events', title: 'Calendar events', singular: 'event', icon: 'calendar', color: '#FF6B4A',
    listSelect: 'id, title, date, type', orderBy: 'date',
    titleOf: (r) => r.title, subtitleOf: (r) => `${new Date(r.date).toDateString()} · ${EVENT_TYPE_LABEL[r.type] ?? r.type}`, searchKeys: ['title'],
    fields: [
      { key: 'title', label: 'Title', type: 'text', required: true },
      { key: 'date', label: 'Date', type: 'date', required: true, placeholder: 'YYYY-MM-DD',
        validate: (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v ?? '') && !isNaN(Date.parse(v)) ? null : 'Use the format YYYY-MM-DD.') },
      { key: 'type', label: 'Type', type: 'select', required: true, default: 'jamb',
        options: Object.entries(EVENT_TYPE_LABEL).map(([value, label]) => ({ value, label })) },
      { key: 'description', label: 'Description', type: 'multiline' },
    ],
  },
  mentors: {
    key: 'mentors', table: 'mentors', title: 'Mentors', singular: 'mentor', icon: 'people', color: '#9A5B00',
    listSelect: 'id, name, profession, is_active', orderBy: 'name',
    titleOf: (r) => r.name, subtitleOf: (r) => `${r.profession}${r.is_active ? '' : ' · hidden'}`, searchKeys: ['name', 'profession'],
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'profession', label: 'Profession', type: 'text', required: true },
      { key: 'bio', label: 'Bio', type: 'multiline', required: true },
      { key: 'years_experience', label: 'Years of experience', type: 'number', default: 0 },
      { key: 'rate', label: 'Rate per session (₦)', type: 'number', default: 0 },
      { key: 'is_active', label: 'Visible to students', type: 'boolean', default: true },
    ],
  },
  schools: {
    key: 'schools', table: 'schools', title: 'Schools', singular: 'school', icon: 'library', color: '#5A5F8F',
    listSelect: 'id, name, state, seats', orderBy: 'name',
    titleOf: (r) => r.name, subtitleOf: (r) => `${r.state} · ${r.seats} seats`, searchKeys: ['name', 'state'],
    fields: [
      { key: 'name', label: 'Name', type: 'text', required: true },
      { key: 'state', label: 'State', type: 'select', required: true, options: opts(NIGERIAN_STATES) },
      { key: 'lga', label: 'LGA', type: 'text' },
      { key: 'contact_email', label: 'Contact email', type: 'text' },
      { key: 'seats', label: 'Seats', type: 'number', default: 0 },
    ],
  },
};

/** Convert a form value to what the database expects. */
export function toDb(field: Field, raw: any): any {
  switch (field.type) {
    case 'number': return raw === '' || raw == null ? null : Number(raw);
    case 'boolean': return !!raw;
    case 'json': return typeof raw === 'string' ? JSON.parse(raw) : raw;
    case 'text': return field.key === 'riasec_code' ? String(raw ?? '').toUpperCase().trim() : (raw ?? '').toString().trim() || null;
    default: return raw === '' ? null : raw;
  }
}
