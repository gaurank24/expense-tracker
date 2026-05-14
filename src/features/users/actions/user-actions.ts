"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { createSignupClient } from "@/lib/supabase/signup";
import { PERMISSIONS } from "@/features/rbac/permissions";
import { requirePermission } from "@/features/rbac/server";
import { parseUser } from "@/features/users/schemas/user-schema";

export async function upsertUserAction(formData: FormData) {
  const payload = parseUser(formData);
  await requirePermission(payload.id ? PERMISSIONS.userEdit : PERMISSIONS.userCreate);
  await requirePermission(PERMISSIONS.userAssignRole);

  const supabase = await createClient();

  if (!payload.id) {
    if (!payload.password) throw new Error("Password is required for new users");
    const signup = createSignupClient();
    const { data, error } = await signup.auth.signUp({
      email: payload.email,
      password: payload.password,
      options: {
        data: { full_name: payload.full_name }
      }
    });
    if (error) throw new Error(error.message);
    if (!data.user?.id) throw new Error("Supabase did not return a user id. Check Auth signup settings.");
    const { error: profileError } = await supabase.from("profiles").insert({
      auth_user_id: data.user.id,
      email: payload.email,
      full_name: payload.full_name,
      role_id: payload.role_id,
      status: payload.status
    });
    if (profileError) throw new Error(profileError.message);
  } else {
    const { id } = payload;
    const values = {
      full_name: payload.full_name,
      email: payload.email,
      role_id: payload.role_id,
      status: payload.status
    };
    const { error } = await supabase.from("profiles").update(values).eq("id", id);
    if (error) throw new Error(error.message);
  }

  revalidatePath("/dashboard/users");
}

export async function toggleUserStatusAction(formData: FormData) {
  await requirePermission(PERMISSIONS.userToggleStatus);
  const id = String(formData.get("id"));
  const status = String(formData.get("status")) === "active" ? "inactive" : "active";
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ status }).eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/users");
}
