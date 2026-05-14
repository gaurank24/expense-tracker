insert into public.roles (name, slug, description)
values ('Super Admin', 'super-admin', 'Full platform access with permission bypass.')
on conflict (slug) do update set name = excluded.name, description = excluded.description;

insert into public.permissions (name, slug, module)
values
  ('View Dashboard', 'dashboard.view', 'dashboard'),
  ('View Roles', 'role.view', 'role'),
  ('Create Roles', 'role.create', 'role'),
  ('Edit Roles', 'role.edit', 'role'),
  ('Delete Roles', 'role.delete', 'role'),
  ('Assign Role Permissions', 'role.assign_permissions', 'role'),
  ('View Users', 'user.view', 'user'),
  ('Create Users', 'user.create', 'user'),
  ('Edit Users', 'user.edit', 'user'),
  ('Assign User Role', 'user.assign_role', 'user'),
  ('Toggle User Status', 'user.toggle_status', 'user'),
  ('View Categories', 'category.view', 'category'),
  ('Create Categories', 'category.create', 'category'),
  ('Edit Categories', 'category.edit', 'category'),
  ('Delete Categories', 'category.delete', 'category'),
  ('View Subcategories', 'subcategory.view', 'subcategory'),
  ('Create Subcategories', 'subcategory.create', 'subcategory'),
  ('Edit Subcategories', 'subcategory.edit', 'subcategory'),
  ('Delete Subcategories', 'subcategory.delete', 'subcategory')
on conflict (slug) do update set name = excluded.name, module = excluded.module;

insert into public.role_permissions (role_id, permission_id)
select r.id, p.id
from public.roles r
cross join public.permissions p
where r.slug = 'super-admin'
on conflict (role_id, permission_id) do nothing;
