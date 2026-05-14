import { z } from "zod";
import { slugify } from "@/lib/utils";

export const roleSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(2),
  slug: z.string().optional(),
  description: z.string().max(500).optional().nullable(),
  permissions: z.array(z.string().uuid()).default([])
});

export function parseRole(formData: FormData) {
  const parsed = roleSchema.parse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    slug: formData.get("slug") || undefined,
    description: formData.get("description") || null,
    permissions: formData.getAll("permissions")
  });

  return {
    ...parsed,
    slug: parsed.slug ? slugify(parsed.slug) : slugify(parsed.name),
    description: parsed.description ?? null
  };
}
