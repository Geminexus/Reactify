import { SplitButton } from "@geminexus/reactify";
import { DownloadIcon } from "lucide-react";

const formats = [
  { id: "csv", label: "Baixar CSV", onSelect: () => {} },
  { id: "xlsx", label: "Baixar planilha", onSelect: () => {} },
];

export default function Estilos() {
  return (
    <div className="flex flex-col items-start gap-4">
      <div className="flex flex-wrap items-center gap-4">
        <SplitButton variant="flat" color="primary" actions={formats}>
          Baixar PDF
        </SplitButton>
        <SplitButton variant="tonal" actions={formats}>
          Baixar PDF
        </SplitButton>
        <SplitButton actions={formats} prependIcon={<DownloadIcon aria-hidden />}>
          Baixar PDF
        </SplitButton>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <SplitButton size="sm" actions={formats}>
          Baixar PDF
        </SplitButton>
        <SplitButton size="lg" variant="flat" color="primary" actions={formats}>
          Baixar PDF
        </SplitButton>
      </div>
    </div>
  );
}
