import { Edit, Plus } from "lucide-react";
import type { Permission, Role } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { upsertRoleAction } from "@/features/roles/actions/role-actions";

export function RoleForm({ role, permissions, selected = [] }: { role?: Role; permissions: Permission[]; selected?: string[] }) {
  const grouped = permissions.reduce<Record<string, Permission[]>>((acc, permission) => {
    acc[permission.module] ??= [];
    acc[permission.module].push(permission);
    return acc;
  }, {});

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size={role ? "sm" : "default"} variant={role ? "outline" : "default"}>
          {role ? <Edit className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {role ? "Edit" : "New role"}
        </Button>
      </DialogTrigger>
      <DialogContent className="w-[min(94vw,820px)]">
        <DialogHeader>
          <DialogTitle>{role ? "Edit role" : "Create role"}</DialogTitle>
          <DialogDescription>Assign only the permissions this role needs. Super Admin bypasses checks automatically.</DialogDescription>
        </DialogHeader>
        <form action={upsertRoleAction} className="grid gap-4">
          {role ? <input type="hidden" name="id" value={role.id} /> : null}
          <div className="grid gap-3 md:grid-cols-2">
            <div className="grid gap-1.5">
              <Label>Name</Label>
              <Input name="name" defaultValue={role?.name} required />
            </div>
            <div className="grid gap-1.5">
              <Label>Slug</Label>
              <Input name="slug" defaultValue={role?.slug} placeholder="auto-generated" />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label>Description</Label>
            <Textarea name="description" defaultValue={role?.description ?? ""} />
          </div>
          <div className="grid gap-3">
            <Label>Permissions</Label>
            <div className="grid max-h-80 gap-3 overflow-y-auto pr-1 md:grid-cols-2">
              {Object.entries(grouped).map(([module, items]) => (
                <div key={module} className="rounded-lg border bg-muted/20 p-3">
                  <h4 className="mb-2 text-sm font-semibold capitalize">{module}</h4>
                  <div className="grid gap-2">
                    {items.map((permission) => (
                      <label key={permission.id} className="flex items-center gap-2 rounded-md px-2 py-1.5 text-sm hover:bg-background">
                        <input type="checkbox" name="permissions" value={permission.id} defaultChecked={selected.includes(permission.id)} className="h-4 w-4 accent-primary" />
                        {permission.name}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <Button type="submit">{role ? "Update role" : "Create role"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
