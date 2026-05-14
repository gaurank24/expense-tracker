import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/layout/page-header";
import { UserForm } from "@/features/users/components/user-form";
import { toggleUserStatusAction } from "@/features/users/actions/user-actions";
import { createClient } from "@/lib/supabase/server";
import { PERMISSIONS, hasPermission } from "@/features/rbac/permissions";
import { getPermissionContext, requirePermission } from "@/features/rbac/server";
import type { Profile, Role } from "@/types/database";

type UserRow = Profile & { roles?: Pick<Role, "name" | "slug"> | Pick<Role, "name" | "slug">[] | null };

export default async function UsersPage() {
  await requirePermission(PERMISSIONS.userView);
  const context = await getPermissionContext();
  const supabase = await createClient();
  const [{ data: userRows }, { data: roleRows }] = await Promise.all([
    supabase.from("profiles").select("*").order("created_at", { ascending: false }),
    supabase.from("roles").select("*").order("name")
  ]);
  const roles = (roleRows ?? []) as Role[];
  const users = ((userRows ?? []) as Profile[]).map((user) => ({
    ...user,
    roles: roles.find((role) => role.id === user.role_id) ?? null
  })) as UserRow[];

  return (
    <div className="grid gap-5">
      <PageHeader title="Users" description="Create users, assign roles, and control account status." action={hasPermission(context, PERMISSIONS.userCreate) ? <UserForm roles={roles} /> : null} />
      {users.length === 0 ? <EmptyState title="No users found" /> : (
        <Card>
          <CardContent className="p-0">
        <Table>
          <TableHeader>
            <TableRow><TableHead>User</TableHead><TableHead>Role</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow>
          </TableHeader>
          <TableBody>
            {users.map((user) => (
              <TableRow key={user.id}>
                <TableCell><div className="font-medium">{user.full_name}</div><div className="text-muted-foreground">{user.email}</div></TableCell>
                <TableCell>{Array.isArray(user.roles) ? user.roles[0]?.name : user.roles?.name}</TableCell>
                <TableCell><Badge variant={user.status === "active" ? "default" : "secondary"}>{user.status}</Badge></TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    {hasPermission(context, PERMISSIONS.userEdit) ? <UserForm user={user} roles={roles} /> : null}
                    {hasPermission(context, PERMISSIONS.userToggleStatus) ? <ConfirmSubmit action={toggleUserStatusAction} id={user.id} fields={{ status: user.status }} label={user.status === "active" ? "Deactivate" : "Activate"} title="Change user status?" description="This immediately changes whether the user can operate in the admin area." variant="outline" /> : null}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
