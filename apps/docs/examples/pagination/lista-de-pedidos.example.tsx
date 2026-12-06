import { List, Pagination, useCollection, useFormat } from "@geminexus/reactify";
import { useState } from "react";

import { orders } from "./pedidos";

// Fora do render: o mesmo objeto a cada render.
const options = { defaultState: { pageSize: 8 } } as const;

/** Trocar de página leva 400 ms, como uma busca ao servidor. */
const fetchPage = () => new Promise((resolve) => setTimeout(resolve, 400));

export default function OrderList() {
  const { formatNumber } = useFormat();
  const collection = useCollection(orders, options);
  const [loading, setLoading] = useState(false);
  // #region trocar
  const goToPage = async (page: number) => {
    setLoading(true);
    await fetchPage();
    collection.setPage(page);
    setLoading(false);
  };
  // #endregion
  return (
    <div className="flex w-full flex-col gap-4">
      <List
        label="Pedidos"
        items={collection.items}
        loading={loading}
        render={(order) => ({
          id: order.id,
          title: order.customer,
          description: `${order.id} · ${order.status}`,
          details: <span className="tabular-nums">{formatNumber("currency", order.total)}</span>,
        })}
      />
      {/* #region pagination */}
      <Pagination
        page={collection.page}
        pageCount={collection.pageCount}
        onPageChange={goToPage}
        disabled={loading}
        layout={{ mobile: "compact" }}
        className="self-center"
      />
      {/* #endregion */}
    </div>
  );
}
