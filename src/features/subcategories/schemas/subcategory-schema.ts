import { z } from "zod";
import { slugify } from "@/lib/utils";

export const subcategorySchema = z.object({
  id: z.string().uuid().optional(),
  category_id: z.string().uuid("Category is required"),
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: z.string().optional(),
  status: z.enum(["active", "inactive"]),
  description: z.string().max(500).optional().nullable()
});

export function parseSubcategory(formData: FormData) {
  const parsed = subcategorySchema.parse({
    id: formData.get("id") || undefined,
    category_id: formData.get("category_id"),
    name: formData.get("name"),
    slug: formData.get("slug") || undefined,
    status: formData.get("status"),
    description: formData.get("description") || null
  });

  return {
    ...parsed,
    slug: parsed.slug ? slugify(parsed.slug) : slugify(parsed.name),
    description: parsed.description ?? null
  };
}
