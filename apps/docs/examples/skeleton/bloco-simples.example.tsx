import { Skeleton } from "@geminexus/reactify";

export default function PlainBlock() {
  return (
    // O bloco simples é decorativo: quem o usa anuncia o carregamento.
    <div role="status" aria-label="Carregando produto" className="flex w-full max-w-sm gap-4">
      <Skeleton className="size-20 shrink-0 rounded-lg" />
      <div className="flex flex-1 flex-col gap-2 pt-1">
        <Skeleton className="h-5 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="mt-2 h-6 w-24" />
      </div>
    </div>
  );
}
