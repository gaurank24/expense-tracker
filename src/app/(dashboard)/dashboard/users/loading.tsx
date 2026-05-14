import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return <div className="grid gap-4"><Skeleton className="h-16" /><Skeleton className="h-56" /><Skeleton className="h-64" /></div>;
}
