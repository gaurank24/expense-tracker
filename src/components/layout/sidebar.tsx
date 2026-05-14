"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderTree, Home, ShieldCheck, Tags, Users } from "lucide-react";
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

export function Sidebar({ menu }: { menu: MenuItem[] }) {
  const pathname = usePathname();

  return (
    <aside className="hidden w-64 border-r bg-background md:block">
      <div className="flex h-16 items-center border-b px-5">
        <div>
          <div className="text-base font-semibold">Expense Admin</div>
          <div className="text-xs text-muted-foreground">Access controlled workspace</div>
        </div>
      </div>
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
    </aside>
  );
}
