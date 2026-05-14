import { redirect } from "next/navigation";
import { Sidebar } from "@/components/layout/sidebar";
import { TopNav } from "@/components/layout/top-nav";
import { getVisibleMenu } from "@/features/rbac/menu";
import { getPermissionContext, requireAuth } from "@/features/rbac/server";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  await requireAuth();
  const context = await getPermissionContext();
  if (!context) redirect("/login");

  const menu = getVisibleMenu(context);

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar menu={menu} />
      <div className="flex min-w-0 flex-1 flex-col">
        <TopNav title="Admin" menu={menu} />
        <main className="flex-1 bg-muted/20 p-4 md:p-6">{children}</main>
      </div>
    </div>
  );
}
