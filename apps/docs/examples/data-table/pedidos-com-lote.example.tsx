import { DataTable, toast, type DataTableFilterField } from "@geminexus/reactify";
import { BanIcon, PrinterIcon, TruckIcon } from "lucide-react";
import { useState } from "react";

import { orderColumns } from "./colunas";
import { orders as initialOrders, statusLabels, type Order, type OrderStatus } from "./pedidos";

const filterFields: DataTableFilterField<Order>[] = [
  {
    type: "select",
    name: "status",
    label: "Situação",
    options: Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
  },
  {
    type: "number",
    name: "minTotal",
    label: "Valor a partir de",
    // Sem coluna com esse `id`: o `filter` diz como a linha passa.
    filter: (order, value) => order.total >= Number(value),
  },
];

const shippable = (order: Order) => order.status === "picking";
const cancellable = (order: Order) =>
  order.status === "awaitingPayment" || order.status === "picking";
const count = (n: number) => (n === 1 ? "1 pedido" : `${n} pedidos`);

export default function OrdersWithBulkActions() {
  const [orders, setOrders] = useState(initialOrders);
  const setStatus = (ids: readonly string[], status: OrderStatus, when: (o: Order) => boolean) =>
    setOrders((current) =>
      current.map((order) =>
        ids.includes(order.id) && when(order) ? { ...order, status } : order,
      ),
    );

  return (
    <DataTable
      className="w-full"
      items={orders}
      columns={orderColumns}
      search={{ placeholder: "Cliente, cidade ou número", keys: ["customer", "city", "id"] }}
      filterFields={filterFields}
      emptyFiltered={{
        title: "Nenhum pedido com esses filtros",
        description: "Troque a situação ou o valor, ou limpe a busca.",
      }}
      // #region lote
      selection={{
        // Os ids marcados que passam nos filtros, de todas as páginas.
        bulkActions: (ids, { clear }) => {
          const selected = orders.filter((order) => ids.includes(order.id));
          const toShip = selected.filter(shippable).length;
          const toCancel = selected.filter(cancellable).length;
          return [
            {
              id: "enviar",
              label: "Marcar como enviados",
              icon: <TruckIcon aria-hidden />,
              disabled: toShip > 0 ? false : "Nenhum pedido marcado está em separação.",
              onSelect: () => {
                setStatus(ids, "shipped", shippable);
                toast.success(`${count(toShip)} a caminho do cliente`);
                clear();
              },
            },
            {
              id: "etiquetas",
              label: "Imprimir etiquetas",
              icon: <PrinterIcon aria-hidden />,
              onSelect: () => toast(`Etiquetas de ${count(ids.length)} na fila da impressora`),
            },
            {
              id: "cancelar",
              label: "Cancelar",
              icon: <BanIcon aria-hidden />,
              destructive: true,
              disabled: toCancel > 0 ? false : "Os pedidos marcados já saíram para entrega.",
              confirm: {
                title: `Cancelar ${count(toCancel)}?`,
                description: "Os itens voltam ao estoque e cada cliente recebe um e-mail.",
              },
              onSelect: () => {
                setStatus(ids, "cancelled", cancellable);
                clear();
              },
            },
          ];
        },
      }}
      // #endregion
    />
  );
}
