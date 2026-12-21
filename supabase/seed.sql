-- =====================================================================
-- Akadah Compass seed data
-- ⚠️  JAMB subject combinations follow the usual JAMB brochure patterns, but
--     universities vary. CUT-OFF MARKS AND EVENT DATES BELOW ARE PLACEHOLDERS
--     (is_verified = false) — verify against JAMB / each university before launch.
-- =====================================================================

-- ---------- 12 RIASEC quiz questions (2 per type) ----------
insert into compass.quiz_questions ("order", riasec_type, text) values
 (1,  'R', 'I enjoy fixing things, like a broken phone, fan or bicycle.'),
 (2,  'I', 'I like solving tricky Maths or Science problems just to find the answer.'),
 (3,  'A', 'I enjoy drawing, writing stories, making music or designing things.'),
 (4,  'S', 'Friends come to me when they need help or someone to talk to.'),
 (5,  'E', 'I like leading a group, convincing people or selling ideas.'),
 (6,  'C', 'I like keeping my notes, money or files neat and well organised.'),
 (7,  'R', 'I would rather build or work with my hands than sit and read all day.'),
 (8,  'I', 'I often ask "why?" and like reading about how things work.'),
 (9,  'A', 'I like coming up with new and original ideas no one has tried.'),
 (10, 'S', 'I would enjoy teaching, nursing or caring for people.'),
 (11, 'E', 'I dream of starting my own business one day.'),
 (12, 'C', 'I am good at following clear steps and paying attention to detail.');

-- ---------- Courses ----------
insert into compass.courses (name, faculty, jamb_subjects, olevel_requirements) values
 ('Medicine and Surgery', 'Clinical Sciences', 'English, Biology, Chemistry, Physics',
   '{"required":["English Language","Mathematics","Biology","Chemistry","Physics"],"min_credits":5}'),
 ('Pharmacy', 'Pharmacy', 'English, Biology, Chemistry, Physics or Mathematics',
   '{"required":["English Language","Mathematics","Biology","Chemistry","Physics"],"min_credits":5}'),
 ('Nursing Science', 'Basic Medical Sciences', 'English, Biology, Chemistry, Physics',
   '{"required":["English Language","Mathematics","Biology","Chemistry","Physics"],"min_credits":5}'),
 ('Computer Science', 'Science / Computing', 'English, Mathematics, Physics, and one of Chemistry, Biology or Economics',
   '{"required":["English Language","Mathematics","Physics"],"any_of":{"count":2,"subjects":["Chemistry","Biology","Further Mathematics","Economics","Computer Studies","Data Processing"]},"min_credits":5}'),
 ('Software Engineering', 'Computing', 'English, Mathematics, Physics, and one of Chemistry, Biology or Economics',
   '{"required":["English Language","Mathematics","Physics"],"any_of":{"count":2,"subjects":["Chemistry","Biology","Further Mathematics","Economics","Computer Studies"]},"min_credits":5}'),
 ('Civil Engineering', 'Engineering', 'English, Mathematics, Physics, Chemistry',
   '{"required":["English Language","Mathematics","Physics","Chemistry"],"any_of":{"count":1,"subjects":["Further Mathematics","Technical Drawing","Biology","Geography"]},"min_credits":5}'),
 ('Electrical/Electronic Engineering', 'Engineering', 'English, Mathematics, Physics, Chemistry',
   '{"required":["English Language","Mathematics","Physics","Chemistry"],"any_of":{"count":1,"subjects":["Further Mathematics","Technical Drawing","Biology"]},"min_credits":5}'),
 ('Law', 'Law', 'English, Literature in English, and two Arts or Social Science subjects',
   '{"required":["English Language","Literature in English","Mathematics"],"any_of":{"count":2,"subjects":["Government","Economics","Christian Religious Studies","Islamic Religious Studies","History","Yoruba","Igbo","Hausa","French","Civic Education"]},"min_credits":5}'),
 ('Accounting', 'Management Sciences', 'English, Mathematics, Economics, and one Social Science subject',
   '{"required":["English Language","Mathematics","Economics"],"any_of":{"count":2,"subjects":["Financial Accounting","Commerce","Government","Geography","Civic Education"]},"min_credits":5}'),
 ('Banking and Finance', 'Management Sciences', 'English, Mathematics, Economics, and one Social Science subject',
   '{"required":["English Language","Mathematics","Economics"],"any_of":{"count":2,"subjects":["Financial Accounting","Commerce","Government","Geography"]},"min_credits":5}'),
 ('Economics', 'Social Sciences', 'English, Mathematics, Economics, and one Social Science subject',
   '{"required":["English Language","Mathematics","Economics"],"any_of":{"count":2,"subjects":["Government","Geography","Commerce","Financial Accounting","Literature in English"]},"min_credits":5}'),
 ('Architecture', 'Environmental Sciences', 'English, Mathematics, Physics, and one of Chemistry, Geography, Fine Art or Technical Drawing',
   '{"required":["English Language","Mathematics","Physics","Chemistry"],"any_of":{"count":1,"subjects":["Geography","Fine Art","Technical Drawing","Further Mathematics"]},"min_credits":5}'),
 ('Biology Education', 'Education', 'English, Biology, Chemistry, and Physics or Mathematics',
   '{"required":["English Language","Mathematics","Biology","Chemistry"],"any_of":{"count":1,"subjects":["Physics","Agricultural Science","Geography"]},"min_credits":5}'),
 ('Mass Communication', 'Social Sciences / Arts', 'English, Literature in English, and two Arts or Social Science subjects',
   '{"required":["English Language","Literature in English","Mathematics"],"any_of":{"count":2,"subjects":["Government","Economics","Christian Religious Studies","Islamic Religious Studies","Geography","French","Civic Education"]},"min_credits":5}'),
 ('Fine and Applied Arts', 'Environmental Sciences / Arts', 'English, Fine Art, and two other subjects',
   '{"required":["English Language","Fine Art","Mathematics"],"any_of":{"count":2,"subjects":["Literature in English","Technical Drawing","Physics","Chemistry","Geography","Government"]},"min_credits":5}'),
 ('Business Administration', 'Management Sciences', 'English, Mathematics, Economics, and one Social Science subject',
   '{"required":["English Language","Mathematics","Economics"],"any_of":{"count":2,"subjects":["Commerce","Financial Accounting","Government","Geography"]},"min_credits":5}'),
 ('Agriculture', 'Agriculture', 'English, Chemistry, Biology or Agricultural Science, and Physics or Mathematics',
   '{"required":["English Language","Mathematics","Chemistry"],"any_of":{"count":2,"subjects":["Biology","Agricultural Science","Physics","Geography"]},"min_credits":5}'),
 ('Statistics', 'Physical Sciences', 'English, Mathematics, and two of Physics, Chemistry or Economics',
   '{"required":["English Language","Mathematics"],"any_of":{"count":3,"subjects":["Physics","Chemistry","Economics","Further Mathematics","Biology"]},"min_credits":5}');

-- ---------- 16 careers ----------
insert into compass.careers (name, slug, riasec_code, description, salary_range, video_url, is_degree_required) values
 ('Medical Doctor', 'medical-doctor', 'ISR', 'Diagnoses and treats illness in hospitals and clinics. Six years of Medicine plus a year of housemanship.', '₦350,000 – ₦1,500,000/month', null, true),
 ('Pharmacist', 'pharmacist', 'ICS', 'Prepares and dispenses medicines and advises patients on safe use. Works in hospitals, retail pharmacies and drug companies.', '₦200,000 – ₦800,000/month', null, true),
 ('Nurse', 'nurse', 'SIR', 'Cares for patients, gives medication and works alongside doctors. Strong demand in Nigeria and abroad.', '₦120,000 – ₦600,000/month', null, true),
 ('Software Engineer', 'software-engineer', 'IRC', 'Builds apps, websites and systems. Many Nigerian engineers work remotely for global companies.', '₦250,000 – ₦2,500,000/month', null, false),
 ('Civil Engineer', 'civil-engineer', 'RIC', 'Designs and supervises roads, bridges, buildings and drainage. COREN registration required.', '₦180,000 – ₦900,000/month', null, true),
 ('Electrical Engineer', 'electrical-engineer', 'RIE', 'Works on power generation, electronics, telecoms and solar systems.', '₦180,000 – ₦900,000/month', null, true),
 ('Lawyer', 'lawyer', 'ESA', 'Advises clients and represents them in court. Five years of Law plus one year at the Nigerian Law School.', '₦150,000 – ₦2,000,000/month', null, true),
 ('Accountant', 'accountant', 'CEI', 'Manages financial records, audits and taxes. ICAN or ACCA certification boosts your career.', '₦150,000 – ₦1,200,000/month', null, true),
 ('Banker / Financial Analyst', 'financial-analyst', 'CEI', 'Analyses money, investments and markets for banks, fintechs and companies.', '₦200,000 – ₦1,500,000/month', null, true),
 ('Architect', 'architect', 'AIR', 'Designs buildings and spaces that are beautiful, safe and useful.', '₦150,000 – ₦1,000,000/month', null, true),
 ('Teacher', 'teacher', 'SAE', 'Teaches and guides students in schools. TRCN registration required to teach professionally.', '₦80,000 – ₦400,000/month', null, true),
 ('Journalist / Media Professional', 'journalist', 'AES', 'Tells stories through news, TV, radio, podcasts and social media.', '₦100,000 – ₦800,000/month', null, false),
 ('Graphic / Product Designer', 'designer', 'AER', 'Designs brands, apps, adverts and products. A strong portfolio matters more than a certificate.', '₦120,000 – ₦1,500,000/month', null, false),
 ('Entrepreneur / Business Manager', 'entrepreneur', 'ECS', 'Starts and runs businesses, manages teams and grows sales.', 'Varies widely', null, false),
 ('Agricultural Scientist / Agripreneur', 'agric-scientist', 'RIE', 'Improves crops, livestock and food production — a huge opportunity in Nigeria.', '₦120,000 – ₦1,000,000/month', null, true),
 ('Data Scientist', 'data-scientist', 'ICR', 'Uses statistics and code to find patterns in data and guide decisions.', '₦250,000 – ₦2,000,000/month', null, false);

insert into compass.career_courses (career_id, course_id)
select c.id, co.id from (values
  ('medical-doctor', 'Medicine and Surgery'),
  ('pharmacist', 'Pharmacy'),
  ('nurse', 'Nursing Science'),
  ('software-engineer', 'Computer Science'),
  ('software-engineer', 'Software Engineering'),
  ('civil-engineer', 'Civil Engineering'),
  ('electrical-engineer', 'Electrical/Electronic Engineering'),
  ('lawyer', 'Law'),
  ('accountant', 'Accounting'),
  ('financial-analyst', 'Banking and Finance'),
  ('financial-analyst', 'Economics'),
  ('architect', 'Architecture'),
  ('teacher', 'Biology Education'),
  ('journalist', 'Mass Communication'),
  ('designer', 'Fine and Applied Arts'),
  ('entrepreneur', 'Business Administration'),
  ('entrepreneur', 'Economics'),
  ('agric-scientist', 'Agriculture'),
  ('data-scientist', 'Statistics'),
  ('data-scientist', 'Computer Science')
) as m(slug, course)
join compass.careers c on c.slug = m.slug
join compass.courses co on co.name = m.course;

-- ---------- Universities (sample) ----------
insert into compass.universities (name, type, state, website) values
 ('University of Lagos', 'federal', 'Lagos', 'https://unilag.edu.ng'),
 ('University of Ibadan', 'federal', 'Oyo', 'https://ui.edu.ng'),
 ('Obafemi Awolowo University', 'federal', 'Osun', 'https://oauife.edu.ng'),
 ('University of Nigeria, Nsukka', 'federal', 'Enugu', 'https://unn.edu.ng'),
 ('Ahmadu Bello University', 'federal', 'Kaduna', 'https://abu.edu.ng'),
 ('University of Benin', 'federal', 'Edo', 'https://uniben.edu'),
 ('Lagos State University', 'state', 'Lagos', 'https://lasu.edu.ng'),
 ('Rivers State University', 'state', 'Rivers', 'https://rsu.edu.ng'),
 ('Covenant University', 'private', 'Ogun', 'https://covenantuniversity.edu.ng'),
 ('Babcock University', 'private', 'Ogun', 'https://babcock.edu.ng'),
 ('Bowen University', 'private', 'Osun', 'https://bowen.edu.ng');

-- ---------- PLACEHOLDER cut-off marks (is_verified = false) ----------
-- Generated: course base mark + university adjustment. Replace with real departmental cut-offs.
insert into compass.university_courses (university_id, course_id, cutoff_mark, year, is_verified)
select u.id, c.id,
       least(400, greatest(160, base.mark + adj.delta)),
       2026, false
from compass.universities u
join (values
  ('University of Lagos', 20), ('University of Ibadan', 20), ('Obafemi Awolowo University', 15),
  ('University of Nigeria, Nsukka', 10), ('Ahmadu Bello University', 5), ('University of Benin', 10),
  ('Lagos State University', 0), ('Rivers State University', -10), ('Covenant University', -15),
  ('Babcock University', -20), ('Bowen University', -20)
) as adj(uni, delta) on adj.uni = u.name
cross join compass.courses c
join (values
  ('Medicine and Surgery', 270), ('Pharmacy', 250), ('Nursing Science', 245), ('Computer Science', 240),
  ('Software Engineering', 235), ('Civil Engineering', 230), ('Electrical/Electronic Engineering', 235),
  ('Law', 255), ('Accounting', 235), ('Banking and Finance', 220), ('Economics', 225), ('Architecture', 225),
  ('Biology Education', 190), ('Mass Communication', 225), ('Fine and Applied Arts', 195),
  ('Business Administration', 220), ('Agriculture', 180), ('Statistics', 200)
) as base(course, mark) on base.course = c.name;

-- ---------- Admission calendar (PLACEHOLDER dates — confirm on jamb.gov.ng / school sites) ----------
insert into compass.admission_events (title, date, type, description) values
 ('JAMB UTME registration opens (estimated)', '2027-01-20', 'jamb', 'Get your NIN ready and buy your e-PIN from an accredited bank or vendor. Date is an estimate — confirm on jamb.gov.ng.'),
 ('JAMB mock exam (estimated)', '2027-03-10', 'mock', 'Optional mock UTME to practise the CBT format.'),
 ('JAMB UTME registration closes (estimated)', '2027-03-05', 'jamb', 'Do not wait till the last week — centres get crowded.'),
 ('UTME main exam window (estimated)', '2027-04-22', 'jamb', 'Print your exam slip about a week before.'),
 ('WAEC SSCE begins (estimated)', '2027-04-28', 'waec', 'Your O''level results decide which courses you qualify for.'),
 ('Post-UTME season begins (estimated)', '2027-07-15', 'post_utme', 'Watch your chosen university''s website for forms and screening dates.'),
 ('First admission lists on JAMB CAPS (estimated)', '2027-09-15', 'admission_list', 'Accept or reject offers on JAMB CAPS promptly.');

-- ---------- Demo mentors (replace with real, vetted mentors) ----------
insert into compass.mentors (name, profession, bio, years_experience, rate, is_active) values
 ('Demo Mentor: Ada O.', 'Software Engineer', 'Builds mobile apps for a fintech. Happy to talk about getting into tech with or without a CS degree.', 6, 5000, true),
 ('Demo Mentor: Tunde A.', 'Medical Doctor', 'Resident doctor. Can explain the path from UTME to housemanship honestly.', 8, 7000, true),
 ('Demo Mentor: Zainab M.', 'Chartered Accountant', 'ICAN member working in audit. Loves helping students who are good with numbers.', 10, 5000, true);
