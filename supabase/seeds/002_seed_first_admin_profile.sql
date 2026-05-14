-- Run this after creating the auth user in Supabase Dashboard > Authentication > Users.
-- Change these values if you want a different initial Super Admin account.
do $$
declare
  admin_email text := 'admin@example.com';
  admin_full_name text := 'Demo Super Admin';
  admin_auth_user_id uuid;
  super_admin_role_id uuid;
begin
  select id into admin_auth_user_id
  from auth.users
  where email = admin_email
  limit 1;

  if admin_auth_user_id is null then
    raise exception 'No auth.users row found for %. Create the user in Supabase Auth first.', admin_email;
  end if;

  select id into super_admin_role_id
  from public.roles
  where slug = 'super-admin'
  limit 1;

  if super_admin_role_id is null then
    raise exception 'Super Admin role is missing. Run 001_seed_rbac.sql first.';
  end if;

  insert into public.profiles (auth_user_id, full_name, email, role_id, status)
  values (admin_auth_user_id, admin_full_name, admin_email, super_admin_role_id, 'active')
  on conflict (auth_user_id) do update
  set full_name = excluded.full_name,
      email = excluded.email,
      role_id = excluded.role_id,
      status = 'active';
end $$;
