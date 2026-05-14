"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderTree, Home, Menu, ShieldCheck, Tags, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import type { getVisibleMenu } from "@/features/rbac/menu";

type MenuItem = ReturnType<typeof getVisibleMenu>[number];

const icons = {
  home: Home,
  "shield-check": ShieldCheck,
  users: Users,
  tags: Tags,
  "folder-tree": FolderTree
} satisfies Record<MenuItem["icon"], React.ComponentType<{ className?: string }>>;

export function MobileSidebar({ menu }: { menu: MenuItem[] }) {
  const pathname = usePathname();

  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden" aria-label="Open menu">
          <Menu className="h-4 w-4" />
        </Button>
      </SheetTrigger>
      <SheetContent>
        <SheetHeader className="border-b">
          <SheetTitle>Expense Admin</SheetTitle>
        </SheetHeader>
        <nav className="grid gap-1 p-3">
          {menu.map((item) => {
            const Icon = icons[item.icon];
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn("flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium text-muted-foreground hover:bg-muted hover:text-foreground", active && "bg-muted text-foreground")}
              >
                <Icon className="h-4 w-4" />
                {item.title}
              </Link>
            );
          })}
        </nav>
      </SheetContent>
    </Sheet>
  );
}
