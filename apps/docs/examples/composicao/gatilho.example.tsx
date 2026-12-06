import { Button, ChipGroup, Popover, Tooltip } from "@geminexus/reactify";
import { PrinterIcon, SlidersHorizontalIcon } from "lucide-react";

const statuses = [
  { value: "awaitingPayment", label: "Aguardando pagamento" },
  { value: "picking", label: "Em separação" },
  { value: "shipped", label: "Enviado" },
];

export default function ListToolbar() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      {/* O Button vira o gatilho do Popover: sem `<button>` a mais em volta. */}
      <Popover
        title="Filtrar pedidos"
        description="Mostre só as situações marcadas."
        trigger={<Button prependIcon={<SlidersHorizontalIcon aria-hidden />}>Filtros</Button>}
      >
        <ChipGroup label="Situação" items={statuses} defaultValue={["picking"]} multiple filter />
      </Popover>
      {/* A dica abre no foco e no mouse do próprio botão. */}
      <Tooltip content="Imprimir as etiquetas dos pedidos marcados">
        <Button size="icon" aria-label="Imprimir etiquetas">
          <PrinterIcon aria-hidden />
        </Button>
      </Tooltip>
    </div>
  );
}
