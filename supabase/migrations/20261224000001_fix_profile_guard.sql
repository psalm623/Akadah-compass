-- Fix: protect_profile_fields() also blocked trusted SQL (SQL Editor, migrations, psql),
-- silently reverting role/plan changes made there.
-- Requests through the Data API always carry a JWT role ('anon' or 'authenticated');
-- direct database sessions carry none and are trusted.
create or replace function compass.protect_profile_fields()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if coalesce(auth.role(), '') not in ('anon', 'authenticated')  -- SQL Editor / service role / migrations
     or compass.is_admin() then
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
