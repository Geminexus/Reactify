import type { TableState } from "@geminexus/reactify";

import { orders, type Order } from "./pedidos";

/**
 * O backend de mentira: filtra pela busca, ordena e devolve só a página
 * pedida, com o total, depois de uma pausa de rede. No app, é o `fetch` da
 * API (ou o `queryFn` do TanStack Query).
 */
export function fetchOrders(state: TableState): Promise<{ items: Order[]; total: number }> {
  const search = (state.search ?? "").trim().toLowerCase();
  const found = orders.filter((order) => order.customer.toLowerCase().includes(search));
  const sorted = state.sort
    ? [...found].sort((a, b) => {
        const key = state.sort!.id as "total" | "createdAt";
        const order = a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0;
        return state.sort!.desc ? -order : order;
      })
    : found;
  const start = (state.page - 1) * state.pageSize;
  return new Promise((resolve) =>
    setTimeout(
      () => resolve({ items: sorted.slice(start, start + state.pageSize), total: found.length }),
      700,
    ),
  );
}
