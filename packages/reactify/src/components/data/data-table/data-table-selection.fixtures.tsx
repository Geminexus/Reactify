import { useState } from "react";
import { fn } from "storybook/test";

import { DataTable, type DataTableProps, type TableState } from "./data-table";
import type { ColumnConfig } from "./columns";
import { orders, type OrderRow } from "../../../docs/orders-table.fixture";
import type { FilterFieldConfig } from "../table-filters";

// Dados e tabelas das composições de seleção e filtros: só para as stories.

const success: DataTableProps<unknown>["query"] = {
  status: "success",
  error: null,
  isFetching: false,
  refetch: fn(),
};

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

const mobileFilters: FilterFieldConfig[] = [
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
  const [state, setState] = useState<TableState>({ page: 1, pageSize: 10, filters: {} });
  return (
    <div className="p-2">
      <DataTable<PeriodOrderRow>
        mode="client"
        rows={periodOrders}
        columns={periodColumns}
        getRowId={(row) => row.id}
        query={success}
        empty={{ title: "Nenhum pedido ainda" }}
        emptyFiltered={{ title: "Nenhum pedido com esses filtros" }}
        filters={mobileFilters}
        state={state}
        onStateChange={(next) => {
          onApply(next.filters);
          setState(next);
        }}
      />
    </div>
  );
}

const serverColumns: ColumnConfig<OrderRow>[] = [
  { id: "number", header: "Pedido", type: "text", priority: 2 },
  { id: "customer", header: "Cliente", type: "text", priority: 1 },
  { id: "quantity", header: "Itens", type: "number", format: "integer", priority: 2 },
];

const serverFilters: FilterFieldConfig[] = [
  { type: "text", name: "customer", label: "Cliente", placeholder: "Nome do cliente" },
];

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
        rows={matching.slice(start, start + state.pageSize)}
        columns={serverColumns}
        getRowId={(row) => row.id}
        query={success}
        empty={{ title: "Nenhum pedido ainda" }}
        filters={serverFilters}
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
