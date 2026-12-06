import { ActionMenu, Chip, toast, useFormat } from "@geminexus/reactify";
import { DownloadIcon, MailIcon, Trash2Icon } from "lucide-react";

import { faturas } from "./faturas";

export default function FaturasDoMes() {
  const { formatNumber, formatDate } = useFormat();
  return (
    <ul className="m-0 flex w-full list-none flex-col divide-y divide-border rounded-lg border border-border bg-card p-0">
      {faturas.map((fatura) => (
        <li key={fatura.numero} className="flex items-center gap-3 py-2 ps-4 pe-2">
          <div className="min-w-0 flex-1">
            {/* O estado desce para baixo do número quando a linha estreita. */}
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="m-0 font-semibold">
                Fatura <span className="tabular-nums">{fatura.numero}</span>
              </p>
              <Chip variant="tonal" color={fatura.paga ? "success" : "neutral"} density="compact">
                {fatura.paga ? "Paga" : `Vence ${formatDate(fatura.vencimento, "date")}`}
              </Chip>
            </div>
            <p className="m-0 text-meta text-muted-foreground">
              {fatura.cliente} ·{" "}
              <span className="tabular-nums">{formatNumber("currency", fatura.valor)}</span>
            </p>
          </div>
          <ActionMenu
            label={`Ações da fatura ${fatura.numero}`}
            actions={[
              {
                id: "baixar",
                label: "Baixar PDF",
                icon: <DownloadIcon aria-hidden />,
                onSelect: () => toast(`Baixando a fatura ${fatura.numero}`),
              },
              {
                id: "reenviar",
                label: "Reenviar ao cliente",
                icon: <MailIcon aria-hidden />,
                disabled: fatura.paga ? "A fatura já foi paga." : false,
                onSelect: () => toast.success(`Fatura ${fatura.numero} reenviada`),
              },
              {
                id: "excluir",
                label: "Excluir fatura",
                icon: <Trash2Icon aria-hidden />,
                destructive: true,
                disabled: fatura.paga ? "Fatura paga não se exclui; faça o estorno." : false,
                confirm: {
                  title: `Excluir a fatura ${fatura.numero}?`,
                  description: "O boleto enviado ao cliente deixa de valer.",
                },
                onSelect: () => toast.success(`Fatura ${fatura.numero} excluída`),
              },
            ]}
          />
        </li>
      ))}
    </ul>
  );
}
