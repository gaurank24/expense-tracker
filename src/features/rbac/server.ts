import { forbidden, redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { hasPermission, type PermissionSlug } from "@/features/rbac/permissions";
import type { PermissionContext } from "@/features/rbac/permissions";

export async function getCurrentUser() {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  return user;
}

export async function getPermissionContext(): Promise<PermissionContext | null> {
  const supabase = await createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("status, role_id")
    .eq("auth_user_id", user.id)
    .maybeSingle();

  if (!profile || profile.status !== "active") return null;

  const { data: role } = profile.role_id
    ? await supabase.from("roles").select("slug").eq("id", profile.role_id).maybeSingle()
    : { data: null };
  const roleSlug = role?.slug;
  const { data: permissions } = await supabase.rpc("current_user_permissions");

  return {
    roleSlug: roleSlug ?? null,
    permissions: permissions ?? []
  };
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requirePermission(permission: PermissionSlug) {
  const context = await getPermissionContext();
  if (!context) redirect("/login");
  if (!hasPermission(context, permission)) forbidden();
  return context;
}
