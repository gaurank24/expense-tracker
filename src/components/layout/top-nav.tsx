import { ShieldCheck } from "lucide-react";
import type { getVisibleMenu } from "@/features/rbac/menu";
import { logoutAction } from "@/features/auth/actions/auth-actions";
import { Button } from "@/components/ui/button";
import { MobileSidebar } from "@/components/layout/mobile-sidebar";
import { ThemeToggle } from "@/components/layout/theme-toggle";

type MenuItem = ReturnType<typeof getVisibleMenu>[number];

export function TopNav({ title, menu }: { title: string; menu: MenuItem[] }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/95 px-4 backdrop-blur md:px-6">
      <div className="flex items-center gap-3">
        <MobileSidebar menu={menu} />
        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5" />
            RBAC Console
          </div>
          <h1 className="text-base font-semibold tracking-normal">{title}</h1>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <ThemeToggle />
        <form action={logoutAction}>
          <Button variant="outline" size="sm" type="submit">Logout</Button>
        </form>
      </div>
    </header>
  );
}
