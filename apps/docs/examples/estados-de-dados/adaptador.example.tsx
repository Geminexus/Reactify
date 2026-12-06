import { Card, List, QueryState, useFormat } from "@geminexus/reactify";

import { useOrdersFetch } from "./busca";

export default function FetchAdapter() {
  const { formatNumber } = useFormat();
  const request = useOrdersFetch();
  return (
    <Card title="Pedidos de hoje" className="w-full">
      {/* O resultado do TanStack Query entra direto; outro formato, campo a campo. */}
      <QueryState
        // #region adaptador
        query={{
          status: request.loading ? "pending" : request.error ? "error" : "success",
          data: request.data,
          error: request.error,
          refetch: request.reload,
        }}
        // #endregion
        skeleton={{ preset: "list", rows: 3 }}
      >
        {(orders) => (
          <List
            label="Pedidos de hoje"
            divider="line"
            items={orders}
            render={(order) => ({
              id: order.id,
              title: order.customer,
              description: `#${order.id} · ${order.city}`,
              details: (
                <span className="tabular-nums">{formatNumber("currency", order.total)}</span>
              ),
            })}
          />
        )}
      </QueryState>
    </Card>
  );
}
