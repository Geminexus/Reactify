import { Button, Tooltip, useFormat } from "@geminexus/reactify";
import { InfoIcon } from "lucide-react";

export default function TouchHint() {
  const { formatNumber } = useFormat();
  return (
    <div className="flex items-center gap-1 text-body">
      Frete grátis
      {/* No toque não há hover: `openOnClick` abre no toque, e o toque fora fecha. */}
      {/* Abre já aberta, para o quadro mostrar a dica; no app, quem abre é o toque. */}
      <Tooltip
        content={`Em pedidos acima de ${formatNumber("currency", 300)} para as capitais.`}
        openOnClick
        defaultOpen
      >
        <Button variant="text" color="neutral" size="icon" aria-label="Sobre o frete grátis">
          <InfoIcon aria-hidden />
        </Button>
      </Tooltip>
    </div>
  );
}
