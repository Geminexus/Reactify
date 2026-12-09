import { DataTable, toast, type ColumnConfig } from "@geminexus/reactify";
import { CalendarIcon, CircleAlertIcon, CircleCheckIcon, ClockIcon } from "lucide-react";

import { invoices, type Invoice } from "./faturas";

// #region colunas
const columns: ColumnConfig<Invoice>[] = [
  { id: "customer", header: "Cliente", priority: 1 },
  {
    id: "dueDate",
    // Cabeçalho em nó: o `textValue` dá o nome do botão de ordenar e do seletor do cartão.
    header: (
      <>
        <CalendarIcon aria-hidden className="size-3.5" />
        Vencimento
      </>
    ),
    textValue: "Vencimento",
    hint: "Último dia para pagar sem juros.",
    type: "date",
    format: "date",
    priority: 2,
  },
  {
    id: "status",
    header: "Situação",
    type: "status",
    priority: 2,
    statuses: {
      overdue: { label: "Vencida", color: "danger", icon: <CircleAlertIcon /> },
      open: { label: "Em aberto", color: "warning", icon: <ClockIcon /> },
      paid: { label: "Paga", color: "success", icon: <CircleCheckIcon /> },
    },
  },
  {
    id: "amount",
    header: "Valor",
    type: "number",
    format: "currency",
    priority: 2,
    // O "?" ao lado do cabeçalho, com a explicação num tooltip.
    hint: "Valor da fatura com impostos, sem juros de atraso.",
    // A coluna em negrito; a fatura vencida, no tom de erro.
    cellClassName: (invoice) =>
      invoice.status === "overdue" ? "font-semibold text-destructive" : "font-semibold",
  },
];
// #endregion

// Busca a fatura antes do clique (aqui, só guarda quais já foram pedidas).
const prefetched = new Set<string>();
function prefetchInvoice(id: string) {
  if (prefetched.has(id)) return;
  prefetched.add(id);
}

export default function HeaderAndCells() {
  return (
    <DataTable
      className="w-full"
      items={invoices}
      columns={columns}
      // Eventos e atributos por linha: o kit mantém a seleção, o foco e o clique.
      rowProps={(invoice) => ({
        "data-invoice": invoice.number,
        onPointerEnter: () => prefetchInvoice(invoice.id),
      })}
      onItemClick={(invoice) => toast(`Fatura ${invoice.number}`)}
      slotProps={{ statusChip: { variant: "tonal" } }}
    />
  );
}
