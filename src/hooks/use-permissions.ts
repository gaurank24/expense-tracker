"use client";

import { useQuery } from "@tanstack/react-query";
import { hasPermission as checkPermission, type PermissionSlug, type PermissionContext } from "@/features/rbac/permissions";

export function usePermissions() {
  return useQuery({
    queryKey: ["me", "permissions"],
    queryFn: async (): Promise<PermissionContext> => {
      const response = await fetch("/api/me/permissions");
      if (!response.ok) throw new Error("Unable to load permissions");
      return response.json();
    }
  });
}

export function useHasPermission(permission: PermissionSlug) {
  const query = usePermissions();
  return {
    ...query,
    hasPermission: checkPermission(query.data, permission)
  };
}

export { checkPermission as hasPermission };
