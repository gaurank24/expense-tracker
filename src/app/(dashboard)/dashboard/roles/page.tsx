import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/layout/page-header";
import { RoleForm } from "@/features/roles/components/role-form";
import { deleteRoleAction } from "@/features/roles/actions/role-actions";
import { createClient } from "@/lib/supabase/server";
import { PERMISSIONS, SUPER_ADMIN_SLUG, hasPermission } from "@/features/rbac/permissions";
import { getPermissionContext, requirePermission } from "@/features/rbac/server";
import type { Permission, Role } from "@/types/database";

type RolePermissionRow = { id: string; role_id: string; permission_id: string };

export default async function RolesPage() {
  await requirePermission(PERMISSIONS.roleView);
  const context = await getPermissionContext();
  const supabase = await createClient();
  const [{ data: roleRows }, { data: permissionRows }, { data: linkRows }] = await Promise.all([
    supabase.from("roles").select("*").order("created_at", { ascending: false }),
    supabase.from("permissions").select("*").order("module").order("slug"),
    supabase.from("role_permissions").select("*")
  ]);
  const roles = (roleRows ?? []) as Role[];
  const permissions = (permissionRows ?? []) as Permission[];
  const links = (linkRows ?? []) as RolePermissionRow[];

  return (
    <div className="grid gap-5">
      <PageHeader title="Roles" description="Create dynamic roles and assign permissions." action={hasPermission(context, PERMISSIONS.roleCreate) ? <RoleForm permissions={permissions} /> : null} />
      {roles.length === 0 ? <EmptyState title="No roles found" /> : (
        <Card>
          <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow><TableHead>Name</TableHead><TableHead>Slug</TableHead><TableHead>Permissions</TableHead><TableHead className="text-right">Actions</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {roles.map((role) => {
              const selected = links.filter((link) => link.role_id === role.id).map((link) => link.permission_id);
              return (
                <TableRow key={role.id}>
                  <TableCell className="font-medium">{role.name}</TableCell>
                  <TableCell><Badge variant={role.slug === SUPER_ADMIN_SLUG ? "default" : "secondary"}>{role.slug}</Badge></TableCell>
                  <TableCell>{role.slug === SUPER_ADMIN_SLUG ? "All permissions" : selected.length}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      {hasPermission(context, PERMISSIONS.roleEdit) ? <RoleForm role={role} permissions={permissions} selected={selected} /> : null}
                      {hasPermission(context, PERMISSIONS.roleDelete) && role.slug !== SUPER_ADMIN_SLUG ? <ConfirmSubmit action={deleteRoleAction} id={role.id} label="Delete" title="Delete role?" description="Users assigned to this role will lose that role reference." /> : null}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
