import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { ConfirmSubmit } from "@/components/ui/confirm-submit";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { PageHeader } from "@/components/layout/page-header";
import { CategoryForm } from "@/features/categories/components/category-form";
import { deleteCategoryAction } from "@/features/categories/actions/category-actions";
import { createClient } from "@/lib/supabase/server";
import { PERMISSIONS, hasPermission } from "@/features/rbac/permissions";
import { getPermissionContext, requirePermission } from "@/features/rbac/server";
import type { Category } from "@/types/database";

export default async function CategoriesPage({ searchParams }: { searchParams: Promise<{ q?: string; page?: string }> }) {
  await requirePermission(PERMISSIONS.categoryView);
  const context = await getPermissionContext();
  const params = await searchParams;
  const page = Math.max(1, Number(params.page ?? 1));
  const pageSize = 10;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const supabase = await createClient();

  let query = supabase.from("categories").select("*", { count: "exact" }).order("created_at", { ascending: false }).range(from, to);
  if (params.q) query = query.or(`name.ilike.%${params.q}%,slug.ilike.%${params.q}%`);
  const { data: categoryRows, count = 0 } = await query;
  const data = (categoryRows ?? []) as Category[];

  return (
    <div className="grid gap-5">
      <PageHeader title="Categories" description="Manage category taxonomy with permission protected actions." action={hasPermission(context, PERMISSIONS.categoryCreate) ? <CategoryForm /> : null} />
      <Card>
        <CardContent className="p-4">
          <form className="flex max-w-md gap-2">
            <Input name="q" placeholder="Search categories" defaultValue={params.q ?? ""} />
            <Button type="submit" variant="outline">Search</Button>
          </form>
        </CardContent>
      </Card>
      {data.length === 0 ? <EmptyState title="No categories found" description="Create a category or adjust your search." /> : (
        <Card>
          <CardContent className="grid gap-4 p-0">
          <Table>
            <TableHeader>
              <TableRow><TableHead>Name</TableHead><TableHead>Slug</TableHead><TableHead>Status</TableHead><TableHead className="text-right">Actions</TableHead></TableRow>
            </TableHeader>
            <TableBody>
              {data.map((category) => (
                <TableRow key={category.id}>
                  <TableCell className="font-medium">{category.name}</TableCell>
                  <TableCell>{category.slug}</TableCell>
                  <TableCell><Badge variant={category.status === "active" ? "default" : "secondary"}>{category.status}</Badge></TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      {hasPermission(context, PERMISSIONS.categoryEdit) ? <CategoryForm category={category} /> : null}
                      {hasPermission(context, PERMISSIONS.categoryDelete) ? <ConfirmSubmit action={deleteCategoryAction} id={category.id} label="Delete" title="Delete category?" description="This permanently deletes the category if no subcategories depend on it." /> : null}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <div className="border-t p-4">
            <Pagination page={page} total={count ?? 0} pageSize={pageSize} basePath="/dashboard/categories" query={params.q} />
          </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
