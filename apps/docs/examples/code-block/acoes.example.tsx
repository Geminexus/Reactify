import { Button, CodeBlock } from "@geminexus/reactify";
import { DownloadIcon } from "lucide-react";

const invoice = `{
  "fatura": "FT-2026-1187",
  "cliente": "Mercado Central",
  "emitidaEm": "2026-11-28",
  "itens": [
    { "produto": "Caneca 350 ml", "quantidade": 24, "valor": 957.6 },
    { "produto": "Luminária de mesa", "quantidade": 2, "valor": 378.0 }
  ],
  "paga": false
}`;

function download() {
  const url = URL.createObjectURL(new Blob([invoice], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = "FT-2026-1187.json";
  link.click();
  URL.revokeObjectURL(url);
}

export default function InvoiceJson() {
  return (
    <CodeBlock
      code={invoice}
      language="json"
      title="FT-2026-1187.json"
      // Botão só de ícone, com o nome no `aria-label`, no tamanho do copiar.
      actions={
        <Button
          variant="text"
          size="icon"
          aria-label="Baixar FT-2026-1187.json"
          className="size-6 pointer-coarse:size-11"
          onClick={download}
        >
          <DownloadIcon aria-hidden className="size-3" />
        </Button>
      }
    />
  );
}
