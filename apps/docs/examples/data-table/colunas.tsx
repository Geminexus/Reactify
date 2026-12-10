import type { ChipAppearance, ColumnConfig } from "@geminexus/reactify";
import {
  CircleCheckIcon,
  CircleMinusIcon,
  HourglassIcon,
  PackageIcon,
  TruckIcon,
} from "lucide-react";

import { statusLabels, type Order, type OrderStatus } from "./pedidos";

// A ordem das chaves é a ordem da coluna ao ordenar por situação.
export const orderStatuses = {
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
} satisfies Record<OrderStatus, ChipAppearance>;

// `priority: 1` é o título do cartão abaixo de 768px (o `cardBelow` padrão); 2 aparece com rótulo;
// 3 (o padrão) só na tabela larga. A cidade não tem coluna: entra só na busca.
export const orderColumns: ColumnConfig<Order>[] = [
  {
    id: "id",
    header: "Pedido",
    priority: 2,
    cell: (order) => <span className="font-mono">#{order.id}</span>,
  },
  { id: "customer", header: "Cliente", priority: 1 },
  { id: "createdAt", header: "Feito em", type: "date", format: "date", priority: 2 },
  { id: "status", header: "Situação", type: "status", priority: 2, statuses: orderStatuses },
  { id: "total", header: "Valor", type: "number", format: "currency", priority: 2 },
];
