import { Button, Tooltip, TooltipContent, TooltipTrigger } from "@geminexus/reactify/primitives";
import { InfoIcon } from "lucide-react";

export default function SobreOFrete() {
  return (
    <div className="flex items-center gap-1 text-sm">
      Frete: R$ 18,90
      <Tooltip>
        <TooltipTrigger
          render={<Button variant="ghost" size="icon-sm" aria-label="Sobre o frete" />}
        >
          <InfoIcon aria-hidden />
        </TooltipTrigger>
        <TooltipContent>Frete grátis em pedidos acima de R$ 200,00</TooltipContent>
      </Tooltip>
    </div>
  );
}
