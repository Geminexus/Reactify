import { Button, Tooltip } from "@geminexus/reactify";
import { CopyIcon, DownloadIcon, MailIcon, PrinterIcon } from "lucide-react";

const actions = [
  { label: "Baixar o PDF", icon: <DownloadIcon aria-hidden /> },
  { label: "Imprimir", icon: <PrinterIcon aria-hidden /> },
  { label: "Reenviar ao cliente", icon: <MailIcon aria-hidden /> },
  { label: "Duplicar fatura", icon: <CopyIcon aria-hidden /> },
];

export default function InvoiceActions() {
  return (
    <div
      role="group"
      aria-label="Ações da fatura 2026-0412"
      className="flex w-fit gap-1 rounded-lg border border-border bg-card p-1"
    >
      {/* Cada botão só de ícone tem o próprio nome; a dica o repete para quem usa o mouse. */}
      {actions.map((action) => (
        <Tooltip key={action.label} content={action.label}>
          <Button variant="text" color="neutral" size="icon" aria-label={action.label}>
            {action.icon}
          </Button>
        </Tooltip>
      ))}
    </div>
  );
}
