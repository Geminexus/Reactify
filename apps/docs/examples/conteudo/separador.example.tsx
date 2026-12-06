import { Separator } from "@geminexus/reactify/primitives";

export default function CustomerSummary() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-3 text-ui">
      <div>
        <p className="font-medium">Mercado Central</p>
        <p className="text-muted-foreground">Cliente desde março de 2024</p>
      </div>
      <Separator />
      <div className="flex h-5 items-center gap-3 text-muted-foreground">
        <span>18 pedidos</span>
        <Separator orientation="vertical" />
        <span>2 faturas em aberto</span>
        <Separator orientation="vertical" />
        <span>Frete grátis</span>
      </div>
    </div>
  );
}
