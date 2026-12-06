import { Button } from "@geminexus/reactify/primitives";
import { DownloadIcon, PlusIcon, Trash2Icon } from "lucide-react";

export default function AcoesDoPedido() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button>
        <PlusIcon data-icon="inline-start" aria-hidden />
        Novo pedido
      </Button>
      <Button variant="outline">
        <DownloadIcon data-icon="inline-start" aria-hidden />
        Exportar
      </Button>
      <Button variant="secondary">Duplicar</Button>
      <Button variant="ghost">Ver histórico</Button>
      <Button variant="destructive" size="icon" aria-label="Excluir pedido">
        <Trash2Icon aria-hidden />
      </Button>
    </div>
  );
}
