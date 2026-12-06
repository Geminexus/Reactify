import { ActionMenu, Button, toast } from "@geminexus/reactify";
import { ChevronDownIcon, DownloadIcon, FileSpreadsheetIcon, FileTextIcon } from "lucide-react";

export default function ExportarRelatorio() {
  return (
    // O `trigger` troca o botão de reticências por um botão com texto.
    <ActionMenu
      trigger={
        <Button
          prependIcon={<DownloadIcon aria-hidden />}
          appendIcon={<ChevronDownIcon aria-hidden />}
        >
          Exportar
        </Button>
      }
      actions={[
        {
          id: "planilha",
          label: "Planilha (.xlsx)",
          icon: <FileSpreadsheetIcon aria-hidden />,
          onSelect: () => toast("Gerando a planilha de vendas"),
        },
        {
          id: "pdf",
          label: "PDF para impressão",
          icon: <FileTextIcon aria-hidden />,
          onSelect: () => toast("Gerando o PDF de vendas"),
        },
      ]}
    />
  );
}
