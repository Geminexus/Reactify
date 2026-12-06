import { Skeleton } from "@geminexus/reactify/primitives";

export default function CustomerCardLoading() {
  return (
    <div
      aria-busy="true"
      aria-label="Carregando cliente"
      role="status"
      className="flex w-full max-w-sm items-center gap-4 rounded-lg border border-border p-4"
    >
      <Skeleton className="size-10 shrink-0 rounded-full" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-3 w-1/2" />
      </div>
      <Skeleton className="h-8 w-20 shrink-0" />
    </div>
  );
}
