import { Edit, Plus, UserPlus } from "lucide-react";
import type { Profile, Role } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { upsertUserAction } from "@/features/users/actions/user-actions";

export function UserForm({ user, roles }: { user?: Profile; roles: Role[] }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size={user ? "sm" : "default"} variant={user ? "outline" : "default"} disabled={roles.length === 0}>
          {user ? <Edit className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
          {user ? "Edit" : "New user"}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{user ? "Edit user" : "Create user"}</DialogTitle>
          <DialogDescription>Assign a role and account status. New users are created through Supabase signup.</DialogDescription>
        </DialogHeader>
        <form action={upsertUserAction} className="grid gap-4">
          {user ? <input type="hidden" name="id" value={user.id} /> : null}
          {user ? <input type="hidden" name="auth_user_id" value={user.auth_user_id} /> : null}
          <div className="grid gap-3 md:grid-cols-2">
            <div className="grid gap-1.5">
              <Label>Full name</Label>
              <Input name="full_name" defaultValue={user?.full_name} required />
            </div>
            <div className="grid gap-1.5">
              <Label>Email</Label>
              <Input name="email" type="email" defaultValue={user?.email} required />
            </div>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            {!user ? (
              <div className="grid gap-1.5">
                <Label>Password</Label>
                <Input name="password" type="password" placeholder="Minimum 8 characters" required />
              </div>
            ) : null}
            <div className="grid gap-1.5">
              <Label>Role</Label>
              <Select name="role_id" defaultValue={user?.role_id ?? roles[0]?.id}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {roles.map((role) => <SelectItem key={role.id} value={role.id}>{role.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label>Status</Label>
            <Select name="status" defaultValue={user?.status ?? "active"}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button type="submit">
            {!user ? <Plus className="h-4 w-4" /> : null}
            {user ? "Update user" : "Create user"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
