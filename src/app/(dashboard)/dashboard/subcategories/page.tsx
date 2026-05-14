import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/layout/page-header";
import { SubcategoryForm } from "@/features/subcategories/components/subcategory-form";
import { deleteSubcategoryAction } from "@/features/subcategories/actions/subcategory-actions";
import { createClient } from "@/lib/supabase/server";
import { PERMISSIONS, hasPermission } from "@/features/rbac/permissions";
import { getPermissionContext, requirePermission } from "@/features/rbac/server";
import type { Category, Subcategory } from "@/types/database";

type SubcategoryRow = Subcategory & { category?: Pick<Category, "id" | "name" | "slug"> | null };

export default async function SubcategoriesPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  await requirePermission(PERMISSIONS.subcategoryView);
  const context = await getPermissionContext();
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? 1));
  const pageSize = 10;
  const supabase = await createClient();
  const { data: categoryRows } = await supabase.from("categories").select("*").eq("status", "active").order("name");
  const categories = (categoryRows ?? []) as Category[];
  let query = supabase.from("subcategories").select("*", { count: "exact" }).order("created_at", { ascending: false }).range((page - 1) * pageSize, page * pageSize - 1);
  if (params.q) query = query.or(`name.ilike.%${params.q}%,slug.ilike.%${params.q}%`);
  const { data: rows = [], count = 0 } = await query;
  const data = (rows ?? []).map((row) => ({
    ...row,
    category: categories.find((category) => category.id === row.category_id) ?? null
  })) as SubcategoryRow[];

  return (
    <div className="grid gap-5">
      <PageHeader title="Subcategories" description="Manage subcategory records linked to categories." action={hasPermission(context, PERMISSIONS.subcategoryCreate) ? <SubcategoryForm categories={categories} /> : null} />
      <Card>
        <CardContent className="p-4">
          <form className="flex max-w-md gap-2">
            <Input name="q" placeholder="Search subcategories" defaultValue={params.q ?? ""} />
            <Button type="submit" variant="outline">Search</Button>
          </form>
        </CardContent>
      </Card>
      {data.length === 0 ? <EmptyState title="No subcategories found" /> : (
        <Card>
          <CardContent className="grid gap-4 p-0">
          <Table>
            <TableHeader>
              <TableRow><TableHead>Name</TableHead><TableHead>Category</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {data.map((subcategory) => (
                <TableRow key={subcategory.id}>
                  <TableCell className="font-medium">{subcategory.name}</TableCell>
                  <TableCell>{subcategory.category?.name}</TableCell>
                  <TableCell><Badge variant={subcategory.status === "active" ? "default" : "secondary"}>{subcategory.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      {hasPermission(context, PERMISSIONS.subcategoryEdit) ? <SubcategoryForm subcategory={subcategory} categories={categories} /> : null}
                      {hasPermission(context, PERMISSIONS.subcategoryDelete) ? <ConfirmSubmit action={deleteSubcategoryAction} id={subcategory.id} label="Delete" title="Delete subcategory?" description="This permanently deletes the selected subcategory." /> : null}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="border-t p-4">
            <Pagination page={page} total={count ?? 0} pageSize={pageSize} basePath="/dashboard/subcategories" query={params.q} />
          </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
