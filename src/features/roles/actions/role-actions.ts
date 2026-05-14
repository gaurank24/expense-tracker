"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { PERMISSIONS, SUPER_ADMIN_SLUG } from "@/features/rbac/permissions";
import { requirePermission } from "@/features/rbac/server";
import { parseRole } from "@/features/roles/schemas/role-schema";

export async function upsertRoleAction(formData: FormData) {
  const payload = parseRole(formData);
  await requirePermission(payload.id ? PERMISSIONS.roleEdit : PERMISSIONS.roleCreate);
  const supabase = await createClient();
  const { id, permissions, ...values } = payload;

  const { data: role, error } = id
    ? await supabase.from("roles").update(values).eq("id", id).select("id").single()
    : await supabase.from("roles").insert(values).select("id").single();
  if (error) throw new Error(error.message);

  await requirePermission(PERMISSIONS.roleAssignPermissions);
  await supabase.from("role_permissions").delete().eq("role_id", role.id);
  if (permissions.length > 0) {
    const { error: linkError } = await supabase.from("role_permissions").insert(permissions.map((permission_id) => ({ role_id: role.id, permission_id })));
    if (linkError) throw new Error(linkError.message);
  }
  revalidatePath("/dashboard/roles");
}

export async function deleteRoleAction(formData: FormData) {
  await requirePermission(PERMISSIONS.roleDelete);
  const id = String(formData.get("id"));
  const supabase = await createClient();
  const { data: role } = await supabase.from("roles").select("slug").eq("id", id).single();
  if (role?.slug === SUPER_ADMIN_SLUG) throw new Error("Super Admin role cannot be deleted");
  const { error } = await supabase.from("roles").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/roles");
}
