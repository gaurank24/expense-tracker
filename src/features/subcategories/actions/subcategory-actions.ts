"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { PERMISSIONS } from "@/features/rbac/permissions";
import { requirePermission } from "@/features/rbac/server";
import { parseSubcategory } from "@/features/subcategories/schemas/subcategory-schema";

export async function upsertSubcategoryAction(formData: FormData) {
  const payload = parseSubcategory(formData);
  await requirePermission(payload.id ? PERMISSIONS.subcategoryEdit : PERMISSIONS.subcategoryCreate);
  const supabase = await createClient();
  const { id, ...values } = payload;
  const query = id ? supabase.from("subcategories").update(values).eq("id", id) : supabase.from("subcategories").insert(values);
  const { error } = await query;
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/subcategories");
}

export async function deleteSubcategoryAction(formData: FormData) {
  await requirePermission(PERMISSIONS.subcategoryDelete);
  const id = String(formData.get("id"));
  const supabase = await createClient();
  const { error } = await supabase.from("subcategories").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/subcategories");
}
