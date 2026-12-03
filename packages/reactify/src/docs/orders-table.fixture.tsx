// Pedidos de exemplo das stories da DataTable (densidade, itens por página e
// carregamento): dados e uma tabela dona do próprio estado. Só para a vitrine:
// fica em `src/docs/`, fora dos caminhos que o pacote exporta.
import { useState } from "react";
import { fn } from "storybook/test";
import {
  ArchiveIcon,
  CircleCheckIcon,
  CircleMinusIcon,
  CopyIcon,
  HourglassIcon,
  TruckIcon,
} from "lucide-react";

import {
  DataTable,
  type DataTableProps,
  type TableState,
} from "../components/data/data-table/data-table";
import type { ColumnConfig } from "../components/data/data-table/columns";

const success: DataTableProps<OrderRow>["query"] = {
  status: "success",
  error: null,
  isFetching: false,
  refetch: fn(),
};

export interface OrderRow {
  id: string;
  number: string;
  customer: string;
  product: string;
  status: "paid" | "pending" | "shipped" | "cancelled";
  quantity: number;
}

const customers = ["Ana Souza", "Bruno Lima", "Carla Dias", "Diego Rocha", "Elisa Prado"];
const products = ["Cadeira de escritório", "Mesa ajustável", 'Monitor 27"', "Teclado sem fio"];
const orderStatuses: OrderRow["status"][] = ["paid", "pending", "shipped", "paid", "cancelled"];

export const orders: OrderRow[] = Array.from({ length: 64 }, (_, index) => ({
  id: `order_${index + 1}`,
  number: `PED-${String(1_204 + index).padStart(5, "0")}`,
  customer: customers[index % customers.length],
  product: products[index % products.length],
  status: orderStatuses[index % orderStatuses.length],
  quantity: [1, 3, 2, 12, 5][index % 5],
}));

const orderColumns: ColumnConfig<OrderRow>[] = [
  { id: "number", header: "Pedido", type: "text", priority: 2 },
  { id: "customer", header: "Cliente", type: "text", priority: 1, sortable: true },
  { id: "product", header: "Produto", type: "text", priority: 2 },
  {
    id: "status",
    header: "Situação",
    type: "status",
    priority: 2,
    statuses: {
      paid: { label: "Pago", color: "success", icon: <CircleCheckIcon /> },
      pending: { label: "Pendente", color: "warning", icon: <HourglassIcon /> },
      shipped: { label: "Enviado", color: "progress", icon: <TruckIcon /> },
      cancelled: {
        label: "Cancelado",
        color: "var(--muted-foreground)",
        icon: <CircleMinusIcon />,
      },
    },
  },
  { id: "quantity", header: "Itens", type: "number", format: "integer", sortable: true },
  {
    id: "actions",
    header: "Ações",
    type: "actions",
    actions: () => [{ id: "copy", label: "Copiar número", icon: <CopyIcon />, onSelect: fn() }],
  },
];

// Larguras declaradas (`width`) em toda coluna de dados: layout fixo, e a
// primeira carga tem as mesmas colunas da tabela pronta.
const columnWidths: Record<string, string> = {
  number: "9rem",
  customer: "12rem",
  product: "14rem",
  status: "9rem",
  quantity: "5rem",
};
const orderColumnsWithWidths: ColumnConfig<OrderRow>[] = orderColumns.map((column) =>
  column.type === "actions" ? column : { ...column, width: columnWidths[column.id] },
);

/** Os recursos que as stories ligam e desligam, repassados à tabela como vêm. */
type OrdersTableFeatures = Partial<
  Pick<
    DataTableProps<OrderRow>,
    | "filters"
    | "stickyHeader"
    | "columnVisibility"
    | "renderExpanded"
    | "onRowClick"
    | "selection"
    | "className"
    | "classNames"
    | "slots"
  >
>;

/**
 * Tabela de pedidos dona do próprio estado, para as stories de densidade,
 * página, carga e recursos (filtros, cabeçalho fixo, colunas, expansão, clique).
 */
export function OrdersTable({
  density,
  pageSize = 10,
  query = success,
  selectable = false,
  rows = orders,
  widths = false,
  ...features
}: OrdersTableFeatures & {
  density?: DataTableProps<OrderRow>["density"];
  pageSize?: number;
  query?: DataTableProps<OrderRow>["query"];
  selectable?: boolean;
  rows?: OrderRow[];
  /** Declara `width` em toda coluna de dados. */
  widths?: boolean;
}) {
  const [state, setState] = useState<TableState>({ page: 1, pageSize, filters: {} });
  return (
    <DataTable<OrderRow>
      {...features}
      mode="client"
      // Primeira carga: ainda não há linha nenhuma.
      rows={query.status === "pending" ? [] : rows}
      columns={widths ? orderColumnsWithWidths : orderColumns}
      getRowId={(row) => row.id}
      query={query}
      empty={{ title: "Nenhum pedido ainda" }}
      emptyFiltered={{
        title: "Nenhum pedido com esses filtros",
        description: "Troque a situação ou o cliente, ou limpe os filtros.",
      }}
      state={state}
      onStateChange={setState}
      density={density}
      // `selection` da story vence; `selectable` liga a múltipla com "Arquivar".
      selection={
        features.selection ??
        (selectable
          ? {
              bulkActions: () => [
                { id: "archive", label: "Arquivar", icon: <ArchiveIcon />, onSelect: fn() },
              ],
            }
          : undefined)
      }
    />
  );
}
