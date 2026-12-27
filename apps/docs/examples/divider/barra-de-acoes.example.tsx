import { Button, Divider } from "@geminexus/reactify";
import { CopyIcon, DownloadIcon, PrinterIcon, Trash2Icon } from "lucide-react";

export default function ActionGroups() {
  return (
    <div
      role="toolbar"
      aria-label="Ações do pedido"
      className="flex items-center gap-1 rounded-lg border border-border bg-card p-1.5"
    >
      <Button variant="text" size="icon" aria-label="Imprimir etiqueta">
        <PrinterIcon aria-hidden />
      </Button>
      <Button variant="text" size="icon" aria-label="Baixar nota fiscal">
        <DownloadIcon aria-hidden />
      </Button>
      <Button variant="text" size="icon" aria-label="Duplicar pedido">
        <CopyIcon aria-hidden />
      </Button>
      {/* O fio separa o grupo que destrói; `my-1.5` o deixa mais curto que a barra. */}
      <Divider orientation="vertical" spacing="sm" className="my-1.5" />
      <Button variant="text" color="destructive" size="icon" aria-label="Excluir pedido">
        <Trash2Icon aria-hidden />
      </Button>
    </div>
  );
}
