import { StoreIcon } from "lucide-react";

/** A marca do rodapé: o ícone e o nome. */
export function Brand() {
  return (
    <span className="flex items-center gap-2 text-ui font-semibold text-foreground">
      <StoreIcon aria-hidden className="size-5 text-primary-outline" />
      Balcão
    </span>
  );
}
