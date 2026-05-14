import { z } from "zod";
import { slugify } from "@/lib/utils";

export const categorySchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(2, "Name must be at least 2 characters"),
  slug: z.string().optional(),
  status: z.enum(["active", "inactive"]),
  description: z.string().max(500).optional().nullable()
});

export type CategoryInput = z.infer<typeof categorySchema>;

export function parseCategory(formData: FormData) {
  const parsed = categorySchema.parse({
    id: formData.get("id") || undefined,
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
