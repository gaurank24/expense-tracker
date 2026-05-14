import { Edit, Plus } from "lucide-react";
import type { Category, Subcategory } from "@/types/database";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { upsertSubcategoryAction } from "@/features/subcategories/actions/subcategory-actions";

export function SubcategoryForm({ subcategory, categories }: { subcategory?: Subcategory; categories: Category[] }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size={subcategory ? "sm" : "default"} variant={subcategory ? "outline" : "default"} disabled={categories.length === 0}>
          {subcategory ? <Edit className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
          {subcategory ? "Edit" : "New subcategory"}
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{subcategory ? "Edit subcategory" : "Create subcategory"}</DialogTitle>
          <DialogDescription>Connect each subcategory to an active parent category.</DialogDescription>
        </DialogHeader>
        <form action={upsertSubcategoryAction} className="grid gap-4">
          {subcategory ? <input type="hidden" name="id" value={subcategory.id} /> : null}
          <div className="grid gap-1.5">
            <Label>Category</Label>
            <Select name="category_id" defaultValue={subcategory?.category_id ?? categories[0]?.id}>
              <SelectTrigger><SelectValue placeholder="Select category" /></SelectTrigger>
              <SelectContent>
                {categories.map((category) => <SelectItem key={category.id} value={category.id}>{category.name}</SelectItem>)}
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-3 md:grid-cols-2">
            <div className="grid gap-1.5">
              <Label>Name</Label>
              <Input name="name" defaultValue={subcategory?.name} required />
            </div>
            <div className="grid gap-1.5">
              <Label>Slug</Label>
              <Input name="slug" defaultValue={subcategory?.slug} placeholder="auto-generated" />
            </div>
          </div>
          <div className="grid gap-1.5">
            <Label>Status</Label>
            <Select name="status" defaultValue={subcategory?.status ?? "active"}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label>Description</Label>
            <Textarea name="description" defaultValue={subcategory?.description ?? ""} />
          </div>
          <Button type="submit">{subcategory ? "Update subcategory" : "Create subcategory"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
