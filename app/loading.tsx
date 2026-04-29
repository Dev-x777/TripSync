import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <div className="shell space-y-8 py-12">
      <Skeleton className="h-16 w-56" />
      <div className="grid gap-6 lg:grid-cols-3">
        <Skeleton className="h-80" />
        <Skeleton className="h-80" />
        <Skeleton className="h-80" />
      </div>
      <Skeleton className="h-56" />
    </div>
  );
}
