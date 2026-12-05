// Pedidos de exemplo das stories da DataTable (densidade, itens por página e
// carregamento): dados e uma tabela dona do próprio estado. Só para a vitrine:
// fica em `src/docs/`, fora dos caminhos que o pacote exporta.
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
} from "@geminexus/reactify/components/data/data-table/data-table";
import type { ColumnConfig } from "@geminexus/reactify/components/data/data-table/columns";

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
    | "filterFields"
    | "loading"
    | "stickyHeader"
    | "columnVisibility"
    | "renderExpanded"
    | "onItemClick"
    | "selection"
    | "className"
    | "classNames"
    | "slots"
  >
>;

/**
 * Tabela de pedidos para as stories de densidade, página, carga e recursos
 * (filtros, cabeçalho fixo, colunas, expansão, clique). O estado fica na
 * própria tabela (`defaultState`).
 */
export function OrdersTable({
  density,
  pageSize = 10,
  selectable = false,
  items = orders,
  widths = false,
  ...features
}: OrdersTableFeatures & {
  density?: DataTableProps<OrderRow>["density"];
  pageSize?: number;
  selectable?: boolean;
  /** Os pedidos; a primeira carga passa `loading` com `[]`. */
  items?: OrderRow[];
  /** Declara `width` em toda coluna de dados. */
  widths?: boolean;
}) {
  return (
    <DataTable
      {...features}
      items={items}
      columns={widths ? orderColumnsWithWidths : orderColumns}
      empty={{ title: "Nenhum pedido ainda" }}
      emptyFiltered={{
        title: "Nenhum pedido com esses filtros",
        description: "Troque a situação ou o cliente, ou limpe os filtros.",
      }}
      defaultState={{ pageSize }}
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
