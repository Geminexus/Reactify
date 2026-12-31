import { Button, QrCode, qrCodeSvg } from "@geminexus/reactify";
import { DownloadIcon } from "lucide-react";

const table = "https://loja.example.com/mesas/12";

export default function Baixar() {
  const download = () => {
    // O mesmo código da tela, como arquivo SVG de 1024px: nítido na impressão.
    const svg = qrCodeSvg(table, { size: 1024, level: "Q" });
    const url = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "mesa-12.svg";
    link.click();
    URL.revokeObjectURL(url);
  };
  return (
    <div className="flex flex-col items-center gap-3">
      <QrCode value={table} level="Q" label="Código QR da mesa 12" />
      <Button prependIcon={<DownloadIcon aria-hidden />} onClick={download}>
        Baixar para imprimir
      </Button>
    </div>
  );
}
