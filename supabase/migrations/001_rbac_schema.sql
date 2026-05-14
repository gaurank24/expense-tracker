create extension if not exists pgcrypto;

create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  description text,
  created_at timestamptz not null default now()
);

create table if not exists public.permissions (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  module text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.role_permissions (
  id uuid primary key default gen_random_uuid(),
  role_id uuid not null references public.roles(id) on delete cascade,
  permission_id uuid not null references public.permissions(id) on delete cascade,
  unique (role_id, permission_id)
);

create table if not exists public.profiles (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null unique references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role_id uuid references public.roles(id) on delete set null,
  status text not null default 'active' check (status in ('active', 'inactive')),
  created_at timestamptz not null default now()
);

create table if not exists public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  status text not null default 'active' check (status in ('active', 'inactive')),
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.subcategories (
  id uuid primary key default gen_random_uuid(),
  category_id uuid not null references public.categories(id) on delete restrict,
  name text not null,
  slug text not null unique,
  status text not null default 'active' check (status in ('active', 'inactive')),
  description text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists profiles_auth_user_id_idx on public.profiles(auth_user_id);
create index if not exists profiles_role_id_idx on public.profiles(role_id);
create index if not exists permissions_module_idx on public.permissions(module);
create index if not exists role_permissions_role_id_idx on public.role_permissions(role_id);
create index if not exists subcategories_category_id_idx on public.subcategories(category_id);

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists touch_categories_updated_at on public.categories;
create trigger touch_categories_updated_at before update on public.categories
for each row execute function public.touch_updated_at();

drop trigger if exists touch_subcategories_updated_at on public.subcategories;
create trigger touch_subcategories_updated_at before update on public.subcategories
for each row execute function public.touch_updated_at();

create or replace function public.current_profile()
returns public.profiles
language sql
security definer
set search_path = public
stable
as $$
  select *
  from public.profiles
  where auth_user_id = auth.uid()
    and status = 'active'
  limit 1
$$;

create or replace function public.is_super_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1
    from public.profiles p
    join public.roles r on r.id = p.role_id
    where p.auth_user_id = auth.uid()
      and p.status = 'active'
      and r.slug = 'super-admin'
  )
$$;

create or replace function public.has_permission(permission_slug text)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select public.is_super_admin()
    or exists (
      select 1
      from public.profiles p
      join public.role_permissions rp on rp.role_id = p.role_id
      join public.permissions perm on perm.id = rp.permission_id
      where p.auth_user_id = auth.uid()
        and p.status = 'active'
        and perm.slug = permission_slug
    )
$$;

create or replace function public.current_user_permissions()
returns text[]
language sql
security definer
set search_path = public
stable
as $$
  select coalesce(array_agg(distinct perm.slug), array[]::text[])
  from public.profiles p
  join public.role_permissions rp on rp.role_id = p.role_id
  join public.permissions perm on perm.id = rp.permission_id
  where p.auth_user_id = auth.uid()
    and p.status = 'active'
$$;

alter table public.roles enable row level security;
alter table public.permissions enable row level security;
alter table public.role_permissions enable row level security;
alter table public.profiles enable row level security;
alter table public.categories enable row level security;
alter table public.subcategories enable row level security;

drop policy if exists "roles select" on public.roles;
create policy "roles select" on public.roles for select to authenticated
using (public.has_permission('role.view') or public.has_permission('user.view') or public.has_permission('user.create') or public.has_permission('user.edit'));

drop policy if exists "roles insert" on public.roles;
create policy "roles insert" on public.roles for insert to authenticated
with check (public.has_permission('role.create'));

drop policy if exists "roles update" on public.roles;
create policy "roles update" on public.roles for update to authenticated
using (public.has_permission('role.edit'))
with check (public.has_permission('role.edit'));

drop policy if exists "roles delete" on public.roles;
create policy "roles delete" on public.roles for delete to authenticated
using (public.has_permission('role.delete') and slug <> 'super-admin');

drop policy if exists "permissions select" on public.permissions;
create policy "permissions select" on public.permissions for select to authenticated
using (public.has_permission('role.view') or public.has_permission('role.assign_permissions'));

drop policy if exists "permissions manage super admin" on public.permissions;
create policy "permissions manage super admin" on public.permissions for all to authenticated
using (public.is_super_admin())
with check (public.is_super_admin());

drop policy if exists "role permissions select" on public.role_permissions;
create policy "role permissions select" on public.role_permissions for select to authenticated
using (public.has_permission('role.view') or public.has_permission('role.assign_permissions'));

drop policy if exists "role permissions manage" on public.role_permissions;
create policy "role permissions manage" on public.role_permissions for all to authenticated
using (public.has_permission('role.assign_permissions'))
with check (public.has_permission('role.assign_permissions'));

drop policy if exists "profiles select" on public.profiles;
create policy "profiles select" on public.profiles for select to authenticated
using (auth_user_id = auth.uid() or public.has_permission('user.view'));

drop policy if exists "profiles insert" on public.profiles;
create policy "profiles insert" on public.profiles for insert to authenticated
with check (public.has_permission('user.create'));

drop policy if exists "profiles update" on public.profiles;
create policy "profiles update" on public.profiles for update to authenticated
using (public.has_permission('user.edit') or public.has_permission('user.toggle_status'))
with check (public.has_permission('user.edit') or public.has_permission('user.toggle_status'));

drop policy if exists "categories select" on public.categories;
create policy "categories select" on public.categories for select to authenticated
using (public.has_permission('category.view') or public.has_permission('subcategory.view') or public.has_permission('subcategory.create') or public.has_permission('subcategory.edit'));

drop policy if exists "categories insert" on public.categories;
create policy "categories insert" on public.categories for insert to authenticated
with check (public.has_permission('category.create'));

drop policy if exists "categories update" on public.categories;
create policy "categories update" on public.categories for update to authenticated
using (public.has_permission('category.edit'))
with check (public.has_permission('category.edit'));

drop policy if exists "categories delete" on public.categories;
create policy "categories delete" on public.categories for delete to authenticated
using (public.has_permission('category.delete'));

drop policy if exists "subcategories select" on public.subcategories;
create policy "subcategories select" on public.subcategories for select to authenticated
using (public.has_permission('subcategory.view'));

drop policy if exists "subcategories insert" on public.subcategories;
create policy "subcategories insert" on public.subcategories for insert to authenticated
with check (public.has_permission('subcategory.create'));

drop policy if exists "subcategories update" on public.subcategories;
create policy "subcategories update" on public.subcategories for update to authenticated
using (public.has_permission('subcategory.edit'))
with check (public.has_permission('subcategory.edit'));

drop policy if exists "subcategories delete" on public.subcategories;
create policy "subcategories delete" on public.subcategories for delete to authenticated
using (public.has_permission('subcategory.delete'));
