import { DataTable, type ColumnConfig, type TableState } from "@geminexus/reactify";
import { useEffect, useState } from "react";

import { orderStatuses } from "./colunas";
import type { Order } from "./pedidos";
import { fetchOrders } from "./servidor";

// No servidor, só ordena a coluna com `sortable: true`: a que o backend ordena.
const columns: ColumnConfig<Order>[] = [
  {
    id: "id",
    header: "Pedido",
    priority: 2,
    cell: (order) => <span className="font-mono">#{order.id}</span>,
  },
  { id: "customer", header: "Cliente", priority: 1 },
  {
    id: "createdAt",
    header: "Feito em",
    type: "date",
    format: "date",
    priority: 2,
    sortable: true,
  },
  { id: "status", header: "Situação", type: "status", priority: 2, statuses: orderStatuses },
  {
    id: "total",
    header: "Valor",
    type: "number",
    format: "currency",
    priority: 2,
    sortable: true,
  },
];

export default function ServerPagination() {
  // #region servidor
  const [state, setState] = useState<TableState>({ page: 1, pageSize: 10, filters: {} });
  const [page, setPage] = useState<{ items: Order[]; total: number }>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let current = true;
    setLoading(true);
    fetchOrders(state).then((result) => {
      if (!current) return;
      setPage(result);
      setLoading(false);
    });
    return () => {
      current = false;
    };
  }, [state]);

  return (
    <DataTable
      className="w-full"
      mode="server"
      items={page?.items ?? []}
      total={page?.total ?? 0}
      state={state}
      onStateChange={setState}
      loading={loading}
      columns={columns}
      search={{ placeholder: "Nome do cliente" }}
      pageSizeOptions={[10, 25]}
    />
  );
  // #endregion
}
