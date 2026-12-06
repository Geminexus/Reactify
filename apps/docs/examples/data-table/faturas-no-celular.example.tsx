import { DataTable, toast, type ColumnConfig } from "@geminexus/reactify";
import { CircleAlertIcon, CircleCheckIcon, ClockIcon, DownloadIcon, SendIcon } from "lucide-react";

import { invoices, type Invoice } from "./faturas";

// #region colunas
const columns: ColumnConfig<Invoice>[] = [
  // O título do cartão.
  { id: "customer", header: "Cliente", priority: 1 },
  // Com rótulo, no corpo do cartão.
  { id: "dueDate", header: "Vencimento", type: "date", format: "date", priority: 2 },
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
    footer: (rows) => rows.reduce((sum, invoice) => sum + invoice.amount, 0),
  },
  // Só na tabela larga.
  { id: "number", header: "Fatura" },
  {
    id: "actions",
    header: "Ações",
    type: "actions",
    actions: (invoice) => [
      {
        id: "cobrar",
        label: "Enviar cobrança",
        icon: <SendIcon aria-hidden />,
        disabled: invoice.status === "paid" ? "A fatura já está paga." : false,
        onSelect: () => toast.success(`Cobrança enviada a ${invoice.customer}`),
      },
      {
        id: "baixar",
        label: "Baixar PDF",
        icon: <DownloadIcon aria-hidden />,
        onSelect: () => toast(`Fatura ${invoice.number} baixada`),
      },
    ],
  },
];
// #endregion

export default function InvoicesOnMobile() {
  return <DataTable className="w-full" items={invoices} columns={columns} />;
}
