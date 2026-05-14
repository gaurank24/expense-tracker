export const SUPER_ADMIN_SLUG = "super-admin";

export const PERMISSIONS = {
  dashboardView: "dashboard.view",
  roleView: "role.view",
  roleCreate: "role.create",
  roleEdit: "role.edit",
  roleDelete: "role.delete",
  roleAssignPermissions: "role.assign_permissions",
  userView: "user.view",
  userCreate: "user.create",
  userEdit: "user.edit",
  userAssignRole: "user.assign_role",
  userToggleStatus: "user.toggle_status",
  categoryView: "category.view",
  categoryCreate: "category.create",
  categoryEdit: "category.edit",
  categoryDelete: "category.delete",
  subcategoryView: "subcategory.view",
  subcategoryCreate: "subcategory.create",
  subcategoryEdit: "subcategory.edit",
  subcategoryDelete: "subcategory.delete"
} as const;

export type PermissionSlug = (typeof PERMISSIONS)[keyof typeof PERMISSIONS] | string;

export type PermissionContext = {
  roleSlug: string | null;
  permissions: string[];
};

export function isSuperAdmin(roleSlug?: string | null) {
  return roleSlug === SUPER_ADMIN_SLUG;
}

export function hasPermission(context: PermissionContext | null | undefined, permission: PermissionSlug) {
  if (!context) return false;
  if (isSuperAdmin(context.roleSlug)) return true;
  return context.permissions.includes(permission);
}

export function hasAnyPermission(context: PermissionContext | null | undefined, permissions: PermissionSlug[]) {
  return permissions.some((permission) => hasPermission(context, permission));
}
