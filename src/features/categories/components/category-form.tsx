import { Edit, Plus } from "lucide-react";
import type { Category } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { upsertCategoryAction } from "@/features/categories/actions/category-actions";

export function CategoryForm({ category }: { category?: Category }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size={category ? "sm" : "default"} variant={category ? "outline" : "default"}>
          {category ? <Edit className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {category ? "Edit" : "New category"}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{category ? "Edit category" : "Create category"}</DialogTitle>
          <DialogDescription>Keep category names clear so reports and filters stay easy to scan.</DialogDescription>
        </DialogHeader>
        <form action={upsertCategoryAction} className="grid gap-4">
          {category ? <input type="hidden" name="id" value={category.id} /> : null}
          <div className="grid gap-3 md:grid-cols-2">
            <div className="grid gap-1.5">
              <Label>Name</Label>
              <Input name="name" defaultValue={category?.name} required />
            </div>
            <div className="grid gap-1.5">
              <Label>Slug</Label>
              <Input name="slug" defaultValue={category?.slug} placeholder="auto-generated" />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label>Status</Label>
            <Select name="status" defaultValue={category?.status ?? "active"}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label>Description</Label>
            <Textarea name="description" defaultValue={category?.description ?? ""} />
          </div>
          <Button type="submit">{category ? "Update category" : "Create category"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
