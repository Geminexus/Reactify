import { Button } from "@geminexus/reactify";
import { PencilIcon, PrinterIcon, RefreshCwIcon } from "lucide-react";

export default function BarraDaTarefa() {
  return (
    <div className="flex w-full max-w-md items-center gap-2 rounded-lg border border-border bg-card px-4 py-2">
      <p className="m-0 min-w-0 flex-1 font-semibold">Conferir o estoque do depósito 2</p>
      <Button variant="text" size="icon" aria-label="Editar a tarefa">
        <PencilIcon aria-hidden />
      </Button>
      <Button variant="text" size="icon" aria-label="Imprimir a tarefa">
        <PrinterIcon aria-hidden />
      </Button>
      <Button variant="text" size="icon" aria-label="Atualizar a tarefa">
        <RefreshCwIcon aria-hidden />
      </Button>
    </div>
  );
}
