-- =====================================================================
-- Akadah Compass: core schema
-- All app tables live in the "compass" schema.
-- =====================================================================

create schema if not exists compass;
create extension if not exists pgcrypto;

-- Expose the schema to the Data API (PostgREST).
-- (Equivalent to Dashboard → Settings → API → Exposed schemas → add "compass".)
alter role authenticator set pgrst.db_schemas = 'public, graphql_public, compass';
notify pgrst, 'reload config';

grant usage on schema compass to anon, authenticated, service_role;

-- ---------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------
create type compass.user_role as enum ('student', 'parent', 'counsellor', 'admin');
create type compass.plan_type as enum ('explorer', 'premium', 'parent_plus', 'school');
create type compass.class_level as enum ('SS1', 'SS2', 'SS3');
create type compass.riasec as enum ('R', 'I', 'A', 'S', 'E', 'C');
create type compass.uni_type as enum ('federal', 'state', 'private');
create type compass.link_status as enum ('pending', 'active', 'revoked');
create type compass.booking_status as enum ('pending', 'confirmed', 'completed', 'cancelled');
create type compass.payment_status as enum ('pending', 'success', 'failed', 'abandoned');
create type compass.event_type as enum ('jamb', 'mock', 'post_utme', 'admission_list', 'waec', 'other');

-- ---------------------------------------------------------------------
-- Tables
-- ---------------------------------------------------------------------
create table compass.schools (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  state text not null,
  lga text,
  contact_email text,
  plan compass.plan_type not null default 'school',
  seats int not null default 0 check (seats >= 0),
  created_at timestamptz not null default now()
);

create table compass.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  role compass.user_role not null default 'student',
  school_id uuid references compass.schools (id) on delete set null,
  class_level compass.class_level,
  state text,
  phone text,
  plan compass.plan_type not null default 'explorer',
  plan_expires_at timestamptz,               -- null = never expires (one-off / free)
  link_code text unique,                     -- short code a student shares with a parent
  checklist jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index profiles_school_idx on compass.profiles (school_id);
create index profiles_role_idx on compass.profiles (role);

create table compass.quiz_questions (
  id serial primary key,
  text text not null,
  riasec_type compass.riasec not null,
  "order" int not null unique
);

create table compass.quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references compass.profiles (id) on delete cascade,
  answers jsonb not null,
  scores jsonb not null,
  top_types text[] not null,
  created_at timestamptz not null default now()
);
create index quiz_attempts_user_idx on compass.quiz_attempts (user_id, created_at desc);

create table compass.careers (
  id serial primary key,
  name text not null,
  slug text not null unique,
  riasec_code text not null check (riasec_code ~ '^[RIASEC]{1,3}$'),
  description text not null default '',
  salary_range text,
  video_url text,
  is_degree_required boolean not null default true
);
create index careers_riasec_idx on compass.careers (riasec_code);

create table compass.courses (
  id serial primary key,
  name text not null unique,
  faculty text not null,
  jamb_subjects text not null,              -- e.g. "English, Physics, Chemistry, Mathematics"
  olevel_requirements jsonb not null default '{"required": [], "min_credits": 5}'::jsonb
);

create table compass.career_courses (
  career_id int not null references compass.careers (id) on delete cascade,
  course_id int not null references compass.courses (id) on delete cascade,
  primary key (career_id, course_id)
);
create index career_courses_course_idx on compass.career_courses (course_id);

create table compass.universities (
  id serial primary key,
  name text not null unique,
  type compass.uni_type not null,
  state text not null,
  website text
);

create table compass.university_courses (
  university_id int not null references compass.universities (id) on delete cascade,
  course_id int not null references compass.courses (id) on delete cascade,
  cutoff_mark int not null check (cutoff_mark between 0 and 400),
  year int not null,
  is_verified boolean not null default false,  -- false = placeholder, verify before relying on it
  primary key (university_id, course_id, year)
);
create index university_courses_course_idx on compass.university_courses (course_id);

create table compass.parent_links (
  parent_id uuid not null references compass.profiles (id) on delete cascade,
  student_id uuid not null references compass.profiles (id) on delete cascade,
  status compass.link_status not null default 'pending',
  created_at timestamptz not null default now(),
  primary key (parent_id, student_id),
  check (parent_id <> student_id)
);
create index parent_links_student_idx on compass.parent_links (student_id);

create table compass.mentors (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references compass.profiles (id) on delete set null,
  name text not null,
  profession text not null,
  bio text not null default '',
  years_experience int not null default 0,
  rate int not null default 0,              -- naira per session
  is_active boolean not null default true
);
create index mentors_active_idx on compass.mentors (is_active);

create table compass.mentor_bookings (
  id uuid primary key default gen_random_uuid(),
  mentor_id uuid not null references compass.mentors (id) on delete cascade,
  student_id uuid not null references compass.profiles (id) on delete cascade,
  booked_by uuid references compass.profiles (id) on delete set null,
  scheduled_at timestamptz not null,
  status compass.booking_status not null default 'pending',
  amount int not null default 0,
  is_free boolean not null default false,
  note text,
  created_at timestamptz not null default now()
);
create index mentor_bookings_student_idx on compass.mentor_bookings (student_id);
create index mentor_bookings_mentor_idx on compass.mentor_bookings (mentor_id, scheduled_at);

create table compass.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references compass.profiles (id) on delete cascade,
  plan compass.plan_type not null,
  amount int not null,                      -- naira
  reference text not null unique,
  provider text not null default 'paystack',
  status compass.payment_status not null default 'pending',
  raw jsonb,
  created_at timestamptz not null default now()
);
create index payments_user_idx on compass.payments (user_id);

create table compass.admission_events (
  id serial primary key,
  title text not null,
  date date not null,
  type compass.event_type not null default 'other',
  description text
);
create index admission_events_date_idx on compass.admission_events (date);

-- Saved admission checks (used for the free-check limit, the home checklist and the PDF report).
create table compass.admission_checks (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references compass.profiles (id) on delete cascade,
  course_id int not null references compass.courses (id),
  jamb_score int not null check (jamb_score between 0 and 400),
  olevel jsonb not null,
  result jsonb not null,
  created_at timestamptz not null default now()
);
create index admission_checks_user_idx on compass.admission_checks (user_id, created_at desc);

-- ---------------------------------------------------------------------
-- Helper functions (security definer so policies don't recurse)
-- ---------------------------------------------------------------------
create or replace function compass.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from compass.profiles where id = auth.uid() and role = 'admin');
$$;

create or replace function compass.is_parent_of(student uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from compass.parent_links
    where parent_id = auth.uid() and student_id = student and status = 'active'
  );
$$;

create or replace function compass.is_counsellor_of(student uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1
    from compass.profiles me
    join compass.profiles s on s.school_id = me.school_id
    where me.id = auth.uid() and me.role = 'counsellor'
      and me.school_id is not null and s.id = student
  );
$$;

create or replace function compass.can_view_student(student uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select student = auth.uid()
      or compass.is_parent_of(student)
      or compass.is_counsellor_of(student)
      or compass.is_admin();
$$;

-- Effective plan: a student whose linked parent has an active Parent Plus gets Premium features.
create or replace function compass.effective_plan(uid uuid default auth.uid())
returns compass.plan_type language sql stable security definer set search_path = '' as $$
  with me as (
    select case when plan <> 'explorer' and (plan_expires_at is null or plan_expires_at > now())
                then plan else 'explorer'::compass.plan_type end as plan
    from compass.profiles where id = uid
  ),
  via_parent as (
    select 'premium'::compass.plan_type as plan
    from compass.parent_links l join compass.profiles p on p.id = l.parent_id
    where l.student_id = uid and l.status = 'active' and p.plan = 'parent_plus'
      and (p.plan_expires_at is null or p.plan_expires_at > now())
    limit 1
  )
  select coalesce(
    (select plan from me where plan <> 'explorer'),
    (select plan from via_parent),
    'explorer'::compass.plan_type
  );
$$;

-- ---------------------------------------------------------------------
-- New-user trigger: create a profile row on sign-up
-- ---------------------------------------------------------------------
create or replace function compass.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  req_role text := meta ->> 'role';
begin
  insert into compass.profiles (id, full_name, role, class_level, state, phone, link_code)
  values (
    new.id,
    nullif(meta ->> 'full_name', ''),
    -- only student/parent may be self-selected; counsellor/admin are granted by an admin
    case when req_role in ('student', 'parent') then req_role::compass.user_role else 'student' end,
    case when meta ->> 'class_level' in ('SS1', 'SS2', 'SS3') then (meta ->> 'class_level')::compass.class_level end,
    nullif(meta ->> 'state', ''),
    coalesce(new.phone, nullif(meta ->> 'phone', '')),
    upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 6))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function compass.handle_new_user();

-- Users can edit their own profile but not grant themselves a plan, a privileged role or a school.
create or replace function compass.protect_profile_fields()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(auth.role(), '') = 'service_role' or compass.is_admin() then
    return new;
  end if;
  new.plan := old.plan;
  new.plan_expires_at := old.plan_expires_at;
  new.school_id := old.school_id;
  new.link_code := old.link_code;
  if new.role is distinct from old.role and new.role not in ('student', 'parent') then
    new.role := old.role;
  end if;
  return new;
end;
$$;

create trigger profiles_protect_fields
  before update on compass.profiles
  for each row execute function compass.protect_profile_fields();

-- ---------------------------------------------------------------------
-- RPCs
-- ---------------------------------------------------------------------

-- Parent links a child by link code (active immediately: the child shared it)
-- or by email (pending until the child approves).
create or replace function compass.link_child(identifier text)
returns compass.link_status language plpgsql security definer set search_path = '' as $$
declare
  child uuid;
  new_status compass.link_status;
begin
  if not exists (select 1 from compass.profiles where id = auth.uid() and role = 'parent') then
    raise exception 'Only parent accounts can link a child';
  end if;

  if position('@' in identifier) > 0 then
    select u.id into child from auth.users u
      join compass.profiles p on p.id = u.id and p.role = 'student'
      where lower(u.email) = lower(trim(identifier));
    new_status := 'pending';
  else
    select id into child from compass.profiles
      where link_code = upper(trim(identifier)) and role = 'student';
    new_status := 'active';
  end if;

  if child is null then
    raise exception 'No student found with that email or code';
  end if;

  insert into compass.parent_links (parent_id, student_id, status)
  values (auth.uid(), child, new_status)
  on conflict (parent_id, student_id)
    do update set status = case when compass.parent_links.status = 'active' then 'active' else excluded.status end;
  return new_status;
end;
$$;

-- Request a mentor booking. Parent Plus families get one free session.
create or replace function compass.request_booking(p_mentor uuid, p_at timestamptz, p_note text default null, p_student uuid default null)
returns compass.mentor_bookings language plpgsql security definer set search_path = '' as $$
declare
  student uuid := coalesce(p_student, auth.uid());
  m compass.mentors;
  has_pp boolean;
  used_free boolean;
  row compass.mentor_bookings;
begin
  if student <> auth.uid() and not compass.is_parent_of(student) then
    raise exception 'You can only book for yourself or a linked child';
  end if;
  if p_at < now() then raise exception 'Pick a time in the future'; end if;

  select * into m from compass.mentors where id = p_mentor and is_active;
  if not found then raise exception 'Mentor not available'; end if;

  -- Parent Plus: the booker's own plan, or the student's linked parent's plan.
  select exists (
    select 1 from compass.profiles p
    where p.plan = 'parent_plus' and (p.plan_expires_at is null or p.plan_expires_at > now())
      and (p.id = auth.uid() or p.id in (select parent_id from compass.parent_links where student_id = student and status = 'active'))
  ) into has_pp;

  select exists (
    select 1 from compass.mentor_bookings b
    where b.is_free and b.status <> 'cancelled'
      and (b.student_id = student or b.booked_by = auth.uid())
  ) into used_free;

  insert into compass.mentor_bookings (mentor_id, student_id, booked_by, scheduled_at, amount, is_free, note)
  values (p_mentor, student, auth.uid(), p_at,
          case when has_pp and not used_free then 0 else m.rate end,
          has_pp and not used_free, p_note)
  returning * into row;
  return row;
end;
$$;

-- ---------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------
grant select on all tables in schema compass to anon, authenticated;
grant insert, update, delete on all tables in schema compass to authenticated;
grant all on all tables in schema compass to service_role;
grant usage, select on all sequences in schema compass to authenticated, service_role;
grant execute on all functions in schema compass to authenticated, service_role;
revoke execute on function compass.handle_new_user() from authenticated;
alter default privileges in schema compass grant select on tables to anon, authenticated;
alter default privileges in schema compass grant insert, update, delete on tables to authenticated;
alter default privileges in schema compass grant all on tables to service_role;

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table compass.schools enable row level security;
alter table compass.profiles enable row level security;
alter table compass.quiz_questions enable row level security;
alter table compass.quiz_attempts enable row level security;
alter table compass.careers enable row level security;
alter table compass.courses enable row level security;
alter table compass.career_courses enable row level security;
alter table compass.universities enable row level security;
alter table compass.university_courses enable row level security;
alter table compass.parent_links enable row level security;
alter table compass.mentors enable row level security;
alter table compass.mentor_bookings enable row level security;
alter table compass.payments enable row level security;
alter table compass.admission_events enable row level security;
alter table compass.admission_checks enable row level security;

-- Public reference data: anyone reads, only admins write.
do $$
declare t text;
begin
  foreach t in array array['quiz_questions','careers','courses','career_courses','universities','university_courses','admission_events']
  loop
    execute format('create policy "%1$s public read" on compass.%1$I for select using (true)', t);
    execute format('create policy "%1$s admin write" on compass.%1$I for all to authenticated using (compass.is_admin()) with check (compass.is_admin())', t);
  end loop;
end $$;

-- Schools
create policy "schools members read" on compass.schools for select to authenticated
  using (compass.is_admin() or id in (select school_id from compass.profiles where id = auth.uid()));
create policy "schools admin write" on compass.schools for all to authenticated
  using (compass.is_admin()) with check (compass.is_admin());

-- Profiles
create policy "profiles view" on compass.profiles for select to authenticated
  using (compass.can_view_student(id)
         -- a student can see the parents linked to them
         or id in (select parent_id from compass.parent_links where student_id = auth.uid()));
create policy "profiles update own" on compass.profiles for update to authenticated
  using (id = auth.uid() or compass.is_admin()) with check (id = auth.uid() or compass.is_admin());

-- Quiz attempts
create policy "attempts view" on compass.quiz_attempts for select to authenticated
  using (compass.can_view_student(user_id));
create policy "attempts insert own" on compass.quiz_attempts for insert to authenticated
  with check (user_id = auth.uid());
create policy "attempts delete own" on compass.quiz_attempts for delete to authenticated
  using (user_id = auth.uid());

-- Admission checks
create policy "checks view" on compass.admission_checks for select to authenticated
  using (compass.can_view_student(user_id));
create policy "checks insert own" on compass.admission_checks for insert to authenticated
  with check (user_id = auth.uid());

-- Parent links
create policy "links view" on compass.parent_links for select to authenticated
  using (parent_id = auth.uid() or student_id = auth.uid() or compass.is_admin());
-- the student approves or revokes; the parent may revoke
create policy "links student update" on compass.parent_links for update to authenticated
  using (student_id = auth.uid()) with check (student_id = auth.uid());
create policy "links delete" on compass.parent_links for delete to authenticated
  using (parent_id = auth.uid() or student_id = auth.uid());
-- inserts go through compass.link_child()

-- Mentors
create policy "mentors read active" on compass.mentors for select
  using (is_active or user_id = auth.uid() or compass.is_admin());
create policy "mentors self update" on compass.mentors for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "mentors admin write" on compass.mentors for all to authenticated
  using (compass.is_admin()) with check (compass.is_admin());

-- Mentor bookings (inserts go through compass.request_booking())
create policy "bookings view" on compass.mentor_bookings for select to authenticated
  using (compass.can_view_student(student_id)
         or mentor_id in (select id from compass.mentors where user_id = auth.uid()));
create policy "bookings cancel own" on compass.mentor_bookings for update to authenticated
  using (student_id = auth.uid() or booked_by = auth.uid())
  with check (status = 'cancelled');
create policy "bookings mentor update" on compass.mentor_bookings for update to authenticated
  using (mentor_id in (select id from compass.mentors where user_id = auth.uid()));

-- Payments: read own; writes only by Edge Functions using the service role.
create policy "payments read own" on compass.payments for select to authenticated
  using (user_id = auth.uid() or compass.is_admin());
