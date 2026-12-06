import {
  Button,
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@geminexus/reactify/primitives";
import { ChevronDownIcon } from "lucide-react";

export default function DeliveryAddress() {
  return (
    <Collapsible className="flex w-full max-w-sm flex-col gap-2 rounded-lg border border-border p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="text-ui font-medium">Endereço de entrega</span>
        <CollapsibleTrigger
          render={<Button variant="ghost" size="icon-sm" aria-label="Mostrar endereço" />}
          className="data-panel-open:[&_svg]:rotate-180"
        >
          <ChevronDownIcon aria-hidden />
        </CollapsibleTrigger>
      </div>
      <CollapsibleContent className="text-ui text-muted-foreground">
        Rua das Flores, 120 · Centro · Belo Horizonte, MG · 30110-012
      </CollapsibleContent>
    </Collapsible>
  );
}
