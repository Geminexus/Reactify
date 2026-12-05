import { Button } from "@geminexus/reactify";
import { DownloadIcon, ExternalLinkIcon } from "lucide-react";

export default function LinksDaEntrega() {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Button
        href="https://rastreio.example.com/BR123456789"
        target="_blank"
        appendIcon={<ExternalLinkIcon aria-hidden />}
      >
        Rastrear a entrega
      </Button>
      <Button
        variant="text"
        href="https://notas.example.com/4F2A9C.pdf"
        target="_blank"
        prependIcon={<DownloadIcon aria-hidden />}
      >
        Baixar a nota fiscal
      </Button>
    </div>
  );
}
