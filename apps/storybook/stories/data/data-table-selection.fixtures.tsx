import { useState } from "react";
import { fn } from "storybook/test";
import { CircleCheckIcon, HourglassIcon, OctagonXIcon, SendIcon } from "lucide-react";

import {
  DataTable,
  type DataTableProps,
  type TableState,
} from "@geminexus/reactify/components/data/data-table/data-table";
import type { ColumnConfig } from "@geminexus/reactify/components/data/data-table/columns";
import { orders, type OrderRow } from "./orders-table.fixture";
import type { DataTableFilterField } from "@geminexus/reactify/components/data/data-table/data-table";

// Dados e tabelas das composições de seleção e filtros: só para as stories.

export interface CustomerRow {
  id: string;
  name: string;
  city: string;
  email: string;
}

export const customers: CustomerRow[] = [
  ["Ana Souza", "Belo Horizonte"],
  ["Bruno Lima", "Recife"],
  ["Carla Dias", "Curitiba"],
  ["Diego Rocha", "Porto Alegre"],
  ["Elisa Prado", "Salvador"],
  ["Fábio Nunes", "Fortaleza"],
  ["Gabriela Melo", "Goiânia"],
].map(([name, city], index) => ({
  id: `customer_${index + 1}`,
  name,
  city,
  email: `${name.split(" ")[0].toLowerCase().replace("á", "a")}@exemplo.com.br`,
}));

export const customerColumns: ColumnConfig<CustomerRow>[] = [
  { id: "name", header: "Cliente", type: "text", priority: 1 },
  { id: "city", header: "Cidade", type: "text", priority: 2 },
  { id: "email", header: "E-mail", type: "text", priority: 3 },
];

const statusOptions = [
  { value: "paid", label: "Pago" },
  { value: "pending", label: "Pendente" },
  { value: "shipped", label: "Enviado" },
  { value: "cancelled", label: "Cancelado" },
];

/** Pedido com o período em que foi feito (coluna que o filtro Período compara). */
interface PeriodOrderRow extends OrderRow {
  period: string;
}

const periods = ["Esta semana", "Este mês", "Mais antigos"];
const periodOrders: PeriodOrderRow[] = orders.map((order, index) => ({
  ...order,
  period: periods[index % periods.length],
}));

const periodColumns: ColumnConfig<PeriodOrderRow>[] = [
  { id: "customer", header: "Cliente", type: "text", priority: 1 },
  { id: "number", header: "Pedido", type: "text", priority: 2 },
  { id: "status", header: "Situação", type: "text", priority: 2 },
  { id: "period", header: "Período", type: "text", priority: 2 },
];

const mobileFilters: DataTableFilterField<PeriodOrderRow>[] = [
  // Só a busca fica na barra; Situação, Cliente e Período vão para o painel.
  { type: "text", name: "number", label: "Buscar pedido", inline: true },
  { type: "select", name: "status", label: "Situação", options: statusOptions },
  { type: "text", name: "customer", label: "Cliente" },
  {
    type: "select",
    name: "period",
    label: "Período",
    options: periods.map((value) => ({ value, label: value })),
  },
];

/** Pedidos com a busca na barra e o resto dos filtros num painel (abaixo de `md`). */
export function PanelFiltersTable({
  onApply,
}: {
  onApply: (filters: TableState["filters"]) => void;
}) {
  return (
    <DataTable
      className="p-2"
      items={periodOrders}
      columns={periodColumns}
      empty={{ title: "Nenhum pedido ainda" }}
      emptyFiltered={{ title: "Nenhum pedido com esses filtros" }}
      filterFields={mobileFilters}
      onStateChange={(next) => onApply(next.filters)}
    />
  );
}

const serverColumns: ColumnConfig<OrderRow>[] = [
  { id: "number", header: "Pedido", type: "text", priority: 2 },
  { id: "customer", header: "Cliente", type: "text", priority: 1 },
  { id: "quantity", header: "Itens", type: "number", format: "integer", priority: 2 },
];

const serverFilters: DataTableFilterField<OrderRow>[] = [
  { type: "text", name: "customer", label: "Cliente", placeholder: "Nome do cliente" },
];

export interface InvoiceRow {
  id: string;
  number: string;
  customer: string;
  dueDate: string;
  amount: number;
  status: "paid" | "open" | "overdue";
}

const invoiceCustomers = [
  "Mercado Bom Preço",
  "Ana Souza",
  "Oficina Duas Rodas",
  "Bruno Lima",
  "Papelaria Central",
  "Carla Dias",
  "Distribuidora Litoral Sul",
];
const invoiceStatuses: InvoiceRow["status"][] = ["open", "paid", "open", "overdue", "paid"];

/** 60 faturas de outubro a dezembro: em aberto, pagas e vencidas. */
export const invoices: InvoiceRow[] = Array.from({ length: 60 }, (_, index) => ({
  id: `invoice_${index + 1}`,
  number: `FAT-${String(3_410 + index).padStart(6, "0")}`,
  customer: invoiceCustomers[index % invoiceCustomers.length],
  dueDate: `2026-${["10", "11", "12"][index % 3]}-${String((index % 27) + 1).padStart(2, "0")}T12:00:00`,
  amount: [1_280, 349.9, 4_715.5, 89, 12_400, 610.25][index % 6],
  status: invoiceStatuses[index % invoiceStatuses.length],
}));

export const invoiceColumns: ColumnConfig<InvoiceRow>[] = [
  { id: "number", header: "Fatura", type: "text", priority: 2 },
  { id: "customer", header: "Cliente", type: "text", priority: 1 },
  { id: "dueDate", header: "Vencimento", type: "date", format: "date", priority: 2 },
  { id: "amount", header: "Valor", type: "number", format: "currency", priority: 2 },
  {
    id: "status",
    header: "Situação",
    type: "status",
    priority: 2,
    statuses: {
      open: { label: "Em aberto", color: "warning", icon: <HourglassIcon /> },
      paid: { label: "Paga", color: "success", icon: <CircleCheckIcon /> },
      overdue: { label: "Vencida", color: "danger", icon: <OctagonXIcon /> },
    },
  },
];

/** Faturas com seleção múltipla e "Enviar cobrança"; a story completa o resto. */
export function InvoicesTable({
  pageSize = 50,
  defaultState,
  ...props
}: Partial<
  Pick<
    DataTableProps<InvoiceRow>,
    "selection" | "rowClassName" | "className" | "filterFields" | "defaultState"
  >
> & {
  pageSize?: number;
}) {
  return (
    <DataTable
      items={invoices}
      columns={invoiceColumns}
      empty={{ title: "Nenhuma fatura ainda" }}
      emptyFiltered={{ title: "Nenhuma fatura com esses filtros" }}
      defaultState={{ pageSize, ...defaultState }}
      {...props}
      selection={
        props.selection ?? {
          bulkActions: () => [
            { id: "remind", label: "Enviar cobrança", icon: <SendIcon />, onSelect: fn() },
          ],
        }
      }
    />
  );
}

/**
 * Pedidos no modo `server`: este componente faz o papel do backend, filtrando
 * e recortando a página antes de entregá-la à tabela.
 */
export function ServerOrdersTable({
  onSelectedChange,
}: {
  onSelectedChange: (ids: string[]) => void;
}) {
  const [state, setState] = useState<TableState>({ page: 1, pageSize: 10, filters: {} });
  const customer = String(state.filters.customer ?? "").toLowerCase();
  const matching = orders.filter((order) => order.customer.toLowerCase().includes(customer));
  const start = (state.page - 1) * state.pageSize;
  return (
    <div className="p-2">
      <DataTable<OrderRow>
        mode="server"
        total={matching.length}
        items={matching.slice(start, start + state.pageSize)}
        columns={serverColumns}
        empty={{ title: "Nenhum pedido ainda" }}
        filterFields={serverFilters}
        state={state}
        onStateChange={setState}
        selection={{
          onSelectedChange,
          bulkActions: () => [{ id: "invoice", label: "Faturar", onSelect: fn() }],
        }}
      />
    </div>
  );
}
