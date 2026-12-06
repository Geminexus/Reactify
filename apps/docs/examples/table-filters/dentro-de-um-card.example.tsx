import { Card, List, TableFilters, useFormat, type FilterFieldConfig } from "@geminexus/reactify";
import { ReceiptTextIcon } from "lucide-react";
import { useState } from "react";

const invoices = [
  { id: "2026-0410", customer: "Mercado Bom Preço", amount: 1284.9, status: "late" },
  { id: "2026-0413", customer: "Café Serra Azul", amount: 486.5, status: "open" },
  { id: "2026-0414", customer: "Empório Vila Rica", amount: 1920, status: "open" },
  { id: "2026-0415", customer: "Papelaria Ponto Final", amount: 158.75, status: "paid" },
];

const fields: FilterFieldConfig[] = [
  {
    type: "select",
    name: "status",
    label: "Situação",
    options: [
      { value: "open", label: "Em aberto" },
      { value: "late", label: "Vencida" },
      { value: "paid", label: "Paga" },
    ],
  },
  { type: "text", name: "customer", label: "Cliente", placeholder: "Nome do cliente" },
];

export default function FiltersInsideCard() {
  const { formatNumber } = useFormat();
  const [filters, setFilters] = useState<Record<string, unknown>>({});
  const customer = String(filters.customer ?? "").toLowerCase();
  const visible = invoices.filter(
    (invoice) =>
      (!filters.status || invoice.status === filters.status) &&
      invoice.customer.toLowerCase().includes(customer),
  );
  return (
    // #region card
    <Card className="w-full" title="Faturas de dezembro" subtitle="Filtros e lista no mesmo quadro">
      <TableFilters fields={fields} fieldColumns={2} onChange={setFilters} />
      <List
        label="Faturas de dezembro"
        layout="media"
        divider="line"
        items={visible}
        empty={{ title: "Nenhuma fatura com esses filtros" }}
        render={(invoice) => ({
          id: invoice.id,
          title: invoice.customer,
          description: `Fatura ${invoice.id}`,
          media: <ReceiptTextIcon aria-hidden />,
          details: <span className="tabular-nums">{formatNumber("currency", invoice.amount)}</span>,
        })}
      />
    </Card>
    // #endregion
  );
}
