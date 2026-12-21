import type { Plan, RiasecType } from '@/types';

export const RIASEC: Record<RiasecType, { name: string; short: string; blurb: string; color: string }> = {
  R: { name: 'Builder', short: 'Realistic', blurb: 'You like hands-on work, tools, machines and the outdoors.', color: '#E07A2E' },
  I: { name: 'Thinker', short: 'Investigative', blurb: 'You love solving problems, asking why and figuring things out.', color: '#3B3FD8' },
  A: { name: 'Creator', short: 'Artistic', blurb: 'You express yourself through ideas, design, words and art.', color: '#B0388F' },
  S: { name: 'Helper', short: 'Social', blurb: 'You enjoy teaching, caring for and supporting people.', color: '#14866D' },
  E: { name: 'Leader', short: 'Enterprising', blurb: 'You like to persuade, lead, sell and start things.', color: '#D6452A' },
  C: { name: 'Organiser', short: 'Conventional', blurb: 'You are great with order, numbers, records and detail.', color: '#5A5F8F' },
};

export const RIASEC_ORDER: RiasecType[] = ['R', 'I', 'A', 'S', 'E', 'C'];

export const ANSWER_OPTIONS = [
  { label: 'Not me', value: 0 },
  { label: 'A little', value: 1 },
  { label: 'Mostly me', value: 2 },
  { label: 'Totally me', value: 3 },
] as const;

export const FREE_MATCH_LIMIT = 3;
export const FREE_CHECKER_LIMIT = 1;
export const FREE_AI_QUESTIONS = 3;

export const PLANS: {
  id: Plan;
  name: string;
  price: string;
  options?: { id: string; label: string; amount: number }[];
  features: string[];
}[] = [
  {
    id: 'explorer',
    name: 'Explorer',
    price: '₦0',
    features: ['Career personality quiz', 'Top 3 career matches', '1 admission check', '3 AI counsellor questions'],
  },
  {
    id: 'premium',
    name: 'Premium',
    price: '₦2,500 one-off · or ₦1,000/month',
    options: [
      { id: 'premium_oneoff', label: '₦2,500 one-off', amount: 2500 },
      { id: 'premium_monthly', label: '₦1,000 / month', amount: 1000 },
    ],
    features: ['All career matches', 'Unlimited admission checks', 'Unlimited AI counsellor', 'Personalised PDF report'],
  },
  {
    id: 'parent_plus',
    name: 'Parent Plus',
    price: '₦5,000 / year',
    options: [{ id: 'parent_plus_yearly', label: '₦5,000 / year', amount: 5000 }],
    features: ['Everything in Premium for your child', 'Parent dashboard', '1 free mentor session'],
  },
  {
    id: 'school',
    name: 'School',
    price: 'Custom',
    features: ['Seats for every student', 'Counsellor dashboard', 'Career day support'],
  },
];

export const NIGERIAN_STATES = [
  'Abia', 'Adamawa', 'Akwa Ibom', 'Anambra', 'Bauchi', 'Bayelsa', 'Benue', 'Borno', 'Cross River', 'Delta',
  'Ebonyi', 'Edo', 'Ekiti', 'Enugu', 'FCT Abuja', 'Gombe', 'Imo', 'Jigawa', 'Kaduna', 'Kano', 'Katsina',
  'Kebbi', 'Kogi', 'Kwara', 'Lagos', 'Nasarawa', 'Niger', 'Ogun', 'Ondo', 'Osun', 'Oyo', 'Plateau', 'Rivers',
  'Sokoto', 'Taraba', 'Yobe', 'Zamfara',
];

export const CLASS_LEVELS = ['SS1', 'SS2', 'SS3'] as const;

export const OLEVEL_SUBJECTS = [
  'English Language', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Agricultural Science',
  'Further Mathematics', 'Economics', 'Government', 'History', 'Literature in English', 'Geography', 'Commerce',
  'Financial Accounting', 'Civic Education', 'Christian Religious Studies', 'Islamic Religious Studies',
  'Technical Drawing', 'Fine Art', 'Yoruba', 'Igbo', 'Hausa', 'French', 'Computer Studies', 'Data Processing',
];

export const OLEVEL_GRADES = ['A1', 'B2', 'B3', 'C4', 'C5', 'C6', 'D7', 'E8', 'F9'] as const;
export type OlevelGrade = (typeof OLEVEL_GRADES)[number];
export const CREDIT_GRADES: OlevelGrade[] = ['A1', 'B2', 'B3', 'C4', 'C5', 'C6'];

export const CHECKLIST_ITEMS = [
  { key: 'took_quiz', label: 'Took the career quiz' },
  { key: 'checked_admission', label: 'Checked my admission chances' },
  { key: 'registered_jamb', label: 'Registered for JAMB' },
  { key: 'wrote_post_utme', label: 'Wrote Post-UTME' },
] as const;

export const EVENT_TYPE_LABEL: Record<string, string> = {
  jamb: 'JAMB',
  mock: 'Mock',
  post_utme: 'Post-UTME',
  admission_list: 'Admission list',
  waec: 'WAEC / NECO',
  other: 'Other',
};
