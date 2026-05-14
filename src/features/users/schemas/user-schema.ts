import { z } from "zod";

export const userSchema = z.object({
  id: z.string().uuid().optional(),
  auth_user_id: z.string().uuid().optional(),
  full_name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(8).optional().or(z.literal("")),
  role_id: z.string().uuid("Role is required"),
  status: z.enum(["active", "inactive"])
});

export function parseUser(formData: FormData) {
  return userSchema.parse({
    id: formData.get("id") || undefined,
    auth_user_id: formData.get("auth_user_id") || undefined,
    full_name: formData.get("full_name"),
    email: formData.get("email"),
    password: formData.get("password") || "",
    role_id: formData.get("role_id"),
    status: formData.get("status")
  });
}
