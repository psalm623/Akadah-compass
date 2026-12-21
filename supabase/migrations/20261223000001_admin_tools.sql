-- Admin tools: list users with their email (auth.users is not exposed to the API).
create or replace function compass.admin_users(search text default null)
returns table (
  id uuid, email text, phone text, full_name text, role compass.user_role, plan compass.plan_type,
  plan_expires_at timestamptz, class_level compass.class_level, state text, school_id uuid,
  created_at timestamptz, last_sign_in_at timestamptz
)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not compass.is_admin() then
    raise exception 'Admins only';
  end if;
  return query
    select p.id, u.email::text, coalesce(p.phone, u.phone::text), p.full_name, p.role, p.plan,
           p.plan_expires_at, p.class_level, p.state, p.school_id, p.created_at, u.last_sign_in_at
    from compass.profiles p
    join auth.users u on u.id = p.id
    where search is null or search = ''
       or p.full_name ilike '%' || search || '%'
       or u.email ilike '%' || search || '%'
       or p.phone ilike '%' || search || '%'
    order by p.created_at desc
    limit 200;
end;
$$;

revoke execute on function compass.admin_users(text) from anon, public;
grant execute on function compass.admin_users(text) to authenticated;
