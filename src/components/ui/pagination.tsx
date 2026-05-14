import Link from "next/link";
import { Button } from "@/components/ui/button";

export function Pagination({ page, total, pageSize, basePath, query }: { page: number; total: number; pageSize: number; basePath: string; query?: string }) {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const href = (target: number) => `${basePath}?page=${target}${query ? `&q=${encodeURIComponent(query)}` : ""}`;

  return (
    <div className="flex items-center justify-between text-sm text-muted-foreground">
      <span>Page {page} of {totalPages}</span>
      <div className="flex gap-2">
        <Button asChild variant="outline" size="sm" aria-disabled={page <= 1}>
          <Link href={href(Math.max(1, page - 1))}>Previous</Link>
        </Button>
        <Button asChild variant="outline" size="sm" aria-disabled={page >= totalPages}>
          <Link href={href(Math.min(totalPages, page + 1))}>Next</Link>
        </Button>
      </div>
    </div>
  );
}
