"use client";

import { hasPermission, type PermissionSlug } from "@/features/rbac/permissions";
import { usePermissions } from "@/hooks/use-permissions";

export function Can({ permission, children, fallback = null }: { permission: PermissionSlug; children: React.ReactNode; fallback?: React.ReactNode }) {
  const { data } = usePermissions();
  return hasPermission(data, permission) ? <>{children}</> : <>{fallback}</>;
}
