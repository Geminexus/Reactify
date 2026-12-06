import {
  Button,
  Card,
  Chip,
  ChipGroup,
  List,
  Pagination,
  toast,
  useFormat,
  type CardProps,
  type ListProps,
  type PaginationProps,
} from "@geminexus/reactify";
import { DownloadIcon, PackageIcon, PlusIcon, PrinterIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import { orders, statusColors, statusLabels, type Order } from "./pedidos";

const filters = [
  { value: "all", label: "Todos" },
  ...Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
];

export interface OrdersScreenProps {
  /** Os botões do pé do cartão. */
  actions?: ReactNode;
  /** Repassado ao `classNames` do cartão. */
  cardClassNames?: CardProps["classNames"];
  /** Repassado ao `classNames` da lista. */
  listClassNames?: ListProps<Order>["classNames"];
  /** Pagina a lista; os `slots` vão para a `Pagination`. */
  pagination?: { pageSize: number; slots?: PaginationProps["slots"] };
}

/**
 * A tela de pedidos do dia, escrita como no app: nenhuma customização aqui.
 * As props só repassam o que cada camada da página muda.
 */
export function OrdersScreen({
  actions,
  cardClassNames,
  listClassNames,
  pagination,
}: OrdersScreenProps) {
  const { formatNumber } = useFormat();
  const [status, setStatus] = useState(["all"]);
  const [openId, setOpenId] = useState("4820");
  const [page, setPage] = useState(1);
  const filtered =
    status[0] === "all" ? orders : orders.filter((order) => order.status === status[0]);
  const pageSize = pagination?.pageSize ?? filtered.length;
  const visible = pagination ? filtered.slice((page - 1) * pageSize, page * pageSize) : filtered;
  return (
    <Card
      title="Pedidos de hoje"
      subtitle={`Loja Centro · ${orders.length} pedidos`}
      className="w-full"
      classNames={cardClassNames}
      actions={
        actions ?? (
          <>
            <Button prependIcon={<DownloadIcon aria-hidden />}>Exportar</Button>
            <Button variant="flat" color="primary" prependIcon={<PlusIcon aria-hidden />}>
              Novo pedido
            </Button>
          </>
        )
      }
    >
      <div className="flex flex-col gap-4">
        <ChipGroup
          label="Situação"
          items={filters}
          value={status}
          onValueChange={(next) => {
            setStatus(next);
            setPage(1);
          }}
          mandatory
        />
        <List
          label="Pedidos de hoje"
          layout="media"
          divider="line"
          items={visible}
          onItemClick={(order) => setOpenId(order.id)}
          empty={{ title: "Nenhum pedido nesta situação" }}
          classNames={listClassNames}
          render={(order) => ({
            id: order.id,
            title: order.customer,
            description: `#${order.id} · ${order.city} · ${order.items} itens`,
            media: <PackageIcon aria-hidden />,
            accent: order.status === "shipped" ? undefined : statusColors[order.status],
            selected: order.id === openId,
            status: (
              <Chip color={statusColors[order.status]} density="compact">
                {statusLabels[order.status]}
              </Chip>
            ),
            details: <span className="tabular-nums">{formatNumber("currency", order.total)}</span>,
            actions: [
              {
                id: "etiqueta",
                label: "Imprimir etiqueta",
                icon: <PrinterIcon aria-hidden />,
                onSelect: () => toast(`Etiqueta do pedido #${order.id} na fila`),
              },
            ],
          })}
        />
        {pagination && filtered.length > pageSize && (
          <Pagination
            layout="compact"
            page={page}
            pageCount={Math.ceil(filtered.length / pageSize)}
            onPageChange={setPage}
            slots={pagination.slots}
            className="self-center"
          />
        )}
      </div>
    </Card>
  );
}
