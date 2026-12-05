import { Button } from "@geminexus/reactify";
import { CopyIcon, DownloadIcon, ReceiptTextIcon } from "lucide-react";

export default function AcoesDaFatura() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button variant="flat" color="primary" prependIcon={<ReceiptTextIcon aria-hidden />}>
        Emitir fatura
      </Button>
      <Button variant="tonal" prependIcon={<CopyIcon aria-hidden />}>
        Duplicar
      </Button>
      <Button prependIcon={<DownloadIcon aria-hidden />}>Exportar CSV</Button>
      <Button variant="text">Ver histórico</Button>
      <Button variant="plain">Cancelar</Button>
    </div>
  );
}
