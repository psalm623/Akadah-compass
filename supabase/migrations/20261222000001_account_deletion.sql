-- Account deletion support.
-- Deleting auth.users cascades to compass.profiles and from there to all personal data
-- (quiz attempts, admission checks, chats, parent links, bookings).
-- Payment records are kept for accounting/tax purposes but detached from the person.

alter table compass.payments alter column user_id drop not null;
alter table compass.payments drop constraint payments_user_id_fkey;
alter table compass.payments
  add constraint payments_user_id_fkey foreign key (user_id)
  references compass.profiles (id) on delete set null;

-- Audit trail without personal data (needed to prove deletions were honoured).
create table compass.account_deletions (
  id uuid primary key default gen_random_uuid(),
  deleted_at timestamptz not null default now(),
  role compass.user_role,
  source text not null default 'app'
);
alter table compass.account_deletions enable row level security;
revoke all on compass.account_deletions from anon, authenticated;
grant all on compass.account_deletions to service_role;
