"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { PERMISSIONS } from "@/features/rbac/permissions";
import { requirePermission } from "@/features/rbac/server";
import { parseCategory } from "@/features/categories/schemas/category-schema";

export async function upsertCategoryAction(formData: FormData) {
  const payload = parseCategory(formData);
  await requirePermission(payload.id ? PERMISSIONS.categoryEdit : PERMISSIONS.categoryCreate);
  const supabase = await createClient();
  const { id, ...values } = payload;
  const query = id ? supabase.from("categories").update(values).eq("id", id) : supabase.from("categories").insert(values);
  const { error } = await query;
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/categories");
}

export async function deleteCategoryAction(formData: FormData) {
  await requirePermission(PERMISSIONS.categoryDelete);
  const id = String(formData.get("id"));
  const supabase = await createClient();
  const { error } = await supabase.from("categories").delete().eq("id", id);
  if (error) throw new Error(error.message);
  revalidatePath("/dashboard/categories");
}
