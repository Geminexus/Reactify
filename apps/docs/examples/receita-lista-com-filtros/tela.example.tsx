import {
  DataTable,
  Page,
  toast,
  type ActionConfig,
  type ColumnConfig,
  type DataTableFilterField,
} from "@geminexus/reactify";
import {
  BanIcon,
  CircleCheckIcon,
  CircleMinusIcon,
  DownloadIcon,
  HourglassIcon,
  PackageIcon,
  PrinterIcon,
  TruckIcon,
} from "lucide-react";
import { useState } from "react";

import { OtherPage, StoreShell, useFakeRouter } from "./loja";
import {
  channelLabels,
  initialOrders,
  statusLabels,
  type Order,
  type OrderStatus,
} from "./pedidos";

const columns: ColumnConfig<Order>[] = [
  {
    id: "id",
    header: "Pedido",
    priority: 2,
    cell: (order) => <span className="font-mono">#{order.id}</span>,
  },
  // `priority: 1` é o título do cartão no celular; 3 some nele. A cidade
  // não tem coluna: entra só na busca.
  { id: "customer", header: "Cliente", priority: 1 },
  {
    id: "channel",
    header: "Canal",
    priority: 3,
    accessor: (order) => channelLabels[order.channel],
  },
  { id: "createdAt", header: "Feito em", type: "date", format: "date", priority: 2 },
  {
    id: "status",
    header: "Situação",
    type: "status",
    priority: 2,
    statuses: {
      awaitingPayment: {
        label: statusLabels.awaitingPayment,
        color: "warning",
        icon: <HourglassIcon />,
      },
      picking: { label: statusLabels.picking, color: "progress", icon: <PackageIcon /> },
      shipped: { label: statusLabels.shipped, color: "info", icon: <TruckIcon /> },
      delivered: { label: statusLabels.delivered, color: "success", icon: <CircleCheckIcon /> },
      cancelled: {
        label: statusLabels.cancelled,
        color: "var(--muted-foreground)",
        icon: <CircleMinusIcon />,
      },
    },
  },
  // #region total
  {
    id: "total",
    header: "Valor",
    type: "number",
    format: "currency",
    priority: 2,
    // O total do que passa nos filtros, de todas as páginas.
    footer: (orders) => orders.reduce((sum, order) => sum + order.total, 0),
  },
  // #endregion
];

const filterFields: DataTableFilterField<Order>[] = [
  {
    type: "select",
    name: "status",
    label: "Situação",
    options: Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
  },
  {
    type: "select",
    name: "channel",
    label: "Canal",
    options: Object.entries(channelLabels).map(([value, label]) => ({ value, label })),
    // O filtro compara a chave; a coluna mostra o rótulo.
    filter: (order, value) => order.channel === value,
  },
];

const shippable = (order: Order) => order.status === "picking";
const cancellable = (order: Order) =>
  order.status === "awaitingPayment" || order.status === "picking";

function OrdersPage() {
  const [orders, setOrders] = useState(initialOrders);
  const setStatus = (
    ids: readonly string[],
    status: OrderStatus,
    when: (order: Order) => boolean,
  ) =>
    setOrders((current) =>
      current.map((order) =>
        ids.includes(order.id) && when(order) ? { ...order, status } : order,
      ),
    );
  const count = (n: number) => (n === 1 ? "1 pedido" : `${n} pedidos`);

  const rowActions = (order: Order): ActionConfig[] => [
    {
      id: "enviar",
      label: "Marcar como enviado",
      icon: <TruckIcon aria-hidden />,
      disabled: shippable(order) ? false : "Só pedido em separação sai para entrega.",
      onSelect: () => {
        setStatus([order.id], "shipped", shippable);
        toast.success(`Pedido #${order.id} enviado`);
      },
    },
    {
      id: "cancelar",
      label: "Cancelar pedido",
      icon: <BanIcon aria-hidden />,
      destructive: true,
      disabled: cancellable(order) ? false : "Pedido enviado ou entregue não se cancela.",
      confirm: {
        title: `Cancelar o pedido #${order.id}?`,
        description: "Os itens voltam ao estoque e o cliente recebe um e-mail.",
      },
      onSelect: () => setStatus([order.id], "cancelled", cancellable),
    },
  ];

  return (
    <Page
      title="Pedidos"
      description="Os pedidos de 13 a 30 de novembro, do mais novo ao mais antigo."
      primaryAction={{
        id: "exportar",
        label: "Exportar",
        icon: <DownloadIcon aria-hidden />,
        onSelect: () => toast.success("Planilha enviada para o seu e-mail"),
      }}
    >
      <DataTable
        // #region tabela
        items={orders}
        columns={[
          ...columns,
          { id: "acoes", header: "Ações", type: "actions", actions: rowActions },
        ]}
        search={{ placeholder: "Cliente, cidade ou número", keys: ["customer", "city", "id"] }}
        filterFields={filterFields}
        defaultState={{ pageSize: 10 }}
        // #endregion
        empty={{ title: "Nenhum pedido no período" }}
        emptyFiltered={{
          title: "Nenhum pedido com esses filtros",
          description: "Troque a situação ou o canal, ou limpe a busca.",
        }}
        selection={{
          // As ações em lote recebem os ids marcados que passam nos filtros.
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
                  toast.success(
                    `${count(toShip)} ${toShip === 1 ? "saiu" : "saíram"} para entrega`,
                  );
                  clear();
                },
              },
              {
                id: "etiquetas",
                label: "Imprimir etiquetas",
                icon: <PrinterIcon aria-hidden />,
                onSelect: () => toast(`Etiquetas de ${count(ids.length)} na fila da impressora`),
              },
              // #region cancelar-em-lote
              {
                id: "cancelar",
                label: "Cancelar",
                icon: <BanIcon aria-hidden />,
                destructive: true,
                disabled: toCancel > 0 ? false : "Os pedidos marcados já foram enviados.",
                confirm: {
                  title: `Cancelar ${count(toCancel)}?`,
                  description: "Só os que ainda não saíram. Os itens voltam ao estoque.",
                },
                onSelect: () => {
                  setStatus(ids, "cancelled", cancellable);
                  clear();
                },
              },
              // #endregion
            ];
          },
        }}
      />
    </Page>
  );
}

export default function OrdersRecipe() {
  const { path, linkRenderer } = useFakeRouter("/pedidos");
  return (
    // #region casca
    <StoreShell path={path} linkRenderer={linkRenderer}>
      {path === "/pedidos" ? <OrdersPage /> : <OtherPage path={path} />}
    </StoreShell>
    // #endregion
  );
}
