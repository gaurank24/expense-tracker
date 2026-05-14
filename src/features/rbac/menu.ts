import { PERMISSIONS, hasAnyPermission, type PermissionContext } from "@/features/rbac/permissions";

export const dashboardMenu = [
  {
    title: "Dashboard",
    href: "/dashboard",
    icon: "home",
    permissions: [PERMISSIONS.dashboardView]
  },
  {
    title: "Roles",
    href: "/dashboard/roles",
    icon: "shield-check",
    permissions: [PERMISSIONS.roleView]
  },
  {
    title: "Users",
    href: "/dashboard/users",
    icon: "users",
    permissions: [PERMISSIONS.userView]
  },
  {
    title: "Categories",
    href: "/dashboard/categories",
    icon: "tags",
    permissions: [PERMISSIONS.categoryView]
  },
  {
    title: "Subcategories",
    href: "/dashboard/subcategories",
    icon: "folder-tree",
    permissions: [PERMISSIONS.subcategoryView]
  }
] as const;

export function getVisibleMenu(context: PermissionContext | null) {
  return dashboardMenu.filter((item) => hasAnyPermission(context, [...item.permissions]));
}
