import { Badge } from "@geminexus/reactify/primitives";
import { TruckIcon } from "lucide-react";

export default function ProductBadges() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Badge>Novo</Badge>
      <Badge variant="secondary">
        <TruckIcon aria-hidden />
        Frete grátis
      </Badge>
      <Badge variant="outline">Atacado</Badge>
      <Badge variant="destructive">Esgotado</Badge>
      <Badge variant="ghost">Sob encomenda</Badge>
    </div>
  );
}
