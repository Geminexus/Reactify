import { ActionMenu, Button, ButtonGroup } from "@geminexus/reactify";
import { ChevronDownIcon, DownloadIcon, PrinterIcon } from "lucide-react";
import { useState } from "react";

export default function Estados() {
  const [printing, setPrinting] = useState(false);
  const print = () => {
    setPrinting(true);
    window.setTimeout(() => setPrinting(false), 1500);
  };
  return (
    <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
      {/* Um botão em andamento não muda a largura do grupo; um menu entra como mais um botão. */}
      <ButtonGroup label="Saída do relatório">
        <Button prependIcon={<PrinterIcon aria-hidden />} loading={printing} onClick={print}>
          Imprimir
        </Button>
        <Button prependIcon={<DownloadIcon aria-hidden />}>Baixar PDF</Button>
        <ActionMenu
          label="Outros formatos"
          trigger={
            <Button size="icon" aria-label="Outros formatos">
              <ChevronDownIcon aria-hidden />
            </Button>
          }
          actions={[
            { id: "csv", label: "Baixar CSV", onSelect: () => {} },
            { id: "xlsx", label: "Baixar planilha", onSelect: () => {} },
          ]}
        />
      </ButtonGroup>
      {/* `disabled` no grupo bloqueia todos. */}
      <ButtonGroup label="Saída do relatório (sem dados)" disabled>
        <Button prependIcon={<PrinterIcon aria-hidden />}>Imprimir</Button>
        <Button prependIcon={<DownloadIcon aria-hidden />}>Baixar PDF</Button>
      </ButtonGroup>
    </div>
  );
}
