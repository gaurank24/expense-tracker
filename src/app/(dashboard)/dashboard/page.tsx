import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PageHeader } from "@/components/layout/page-header";
import { PERMISSIONS } from "@/features/rbac/permissions";
import { requirePermission } from "@/features/rbac/server";

export default async function DashboardPage() {
  await requirePermission(PERMISSIONS.dashboardView);

  return (
    <div className="grid gap-5">
      <PageHeader title="Overview" description="RBAC protected administration workspace." />
      <div className="grid gap-4 md:grid-cols-3">
        {["Roles and permissions", "User lifecycle", "Catalog modules"].map((title) => (
          <Card key={title}>
            <CardHeader><CardTitle>{title}</CardTitle></CardHeader>
            <CardContent className="text-sm text-muted-foreground">Ready for production Supabase policies and app-level permission guards.</CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
